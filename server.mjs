import { createReadStream, existsSync } from 'node:fs'
import { stat, readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createServer } from 'node:http'
import { invokeLLM, synthesizeSpeech } from './server/_core/llm.mjs'

const root = fileURLToPath(new URL('.', import.meta.url))
const dist = join(root, 'dist')
const port = Number(process.env.PORT || 3000)
const allowedLanguages = new Set(['fr', 'ar', 'zgh'])
const responseSchema = {
  type: 'json_schema',
  json_schema: {
    name: 'materna_voice_extraction',
    strict: true,
    schema: {
      type: 'object',
      properties: {
        systolic: { type: ['integer', 'null'] },
        diastolic: { type: ['integer', 'null'] },
        symptoms: { type: 'array', items: { type: 'string' } },
        missing_fields: { type: 'array', items: { type: 'string' } },
        follow_up_question: { type: 'string' },
        reply_text: { type: 'string' },
      },
      required: ['systolic', 'diastolic', 'symptoms', 'missing_fields', 'follow_up_question', 'reply_text'],
      additionalProperties: false,
    },
  },
}

function json(response, status, body) {
  const payload = JSON.stringify(body)
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' })
  response.end(payload)
}

async function body(request) {
  let content = ''
  for await (const chunk of request) {
    content += chunk
    if (content.length > 100_000) throw new Error('request too large')
  }
  return JSON.parse(content || '{}')
}

function languageOf(value) { return allowedLanguages.has(value) ? value : 'fr' }
function disclaimer(language) {
  return language === 'ar' ? 'أداة للفحص والتنبيه، وليست تشخيصاً.' : language === 'zgh' ? 'ⵜⴰⵏⴰⵡⵜ ⵏ ⵓⵙⵏⵎⵎⵔ ⴷ ⵓⵙⵉⵡⵍ، ⵓⵔ ⵜⴳⵉ ⵎⴰⵙ ⴰⵙⵙⵉⵏ.' : 'Outil de dépistage et d’alerte, pas un diagnostic.'
}
function dangerReply(language) {
  return language === 'ar' ? 'تم ذكر علامات خطيرة. اتصلي بالقابلة أو توجهي إلى المركز الصحي الآن.' : language === 'zgh' ? 'ⵎⵎⵉⵙ ⵏ ⵓⵙⵉⵡⵍ ⵉⵜⵜⵡⴰⵙⵏ. ⵙⵙⵉⵡⵍ ⵉ ⵜⴰⵎⵙⵙⵉⵔⵜ ⵏⵏⵎ ⵏⵉⵖ ⵔⵓⵃ ⵖⵔ ⵓⵙⵏⵙⵓ ⵏ ⵜⵏⵎⵎⵉⵔⵜ ⵉⵎⵉⵔ.' : 'Des signes dangereux sont mentionnés. Contacte ta sage-femme ou rends-toi au centre de santé maintenant.'
}
function dangerIn(text) { return /saign|sang|bleed|نزيف|دم|ⴰⵙⵉⵎⵎⵉ|vision trouble|blurred|رؤية ضبابية|ⵜⵉⵜ/.test(text.toLowerCase()) }
function numbers(text) { return [...text.matchAll(/\b(\d{2,3})\s*(?:[/surعلى]|\s)\s*(\d{2,3})\b/gi)].map((match) => [Number(match[1]), Number(match[2])])[0] || [] }
function fallbackExtraction(transcribed, language) {
  const [systolic = null, diastolic = null] = numbers(transcribed)
  const symptoms = []
  if (/saign|sang|bleed|نزيف|دم|ⴰⵙⵉⵎⵎⵉ/i.test(transcribed)) symptoms.push('bleeding')
  if (/tête|céphal|headache|صداع|ⵓⵇⵔⴰ/i.test(transcribed)) symptoms.push('headache')
  if (/vision|vue|blurred|رؤية|ⵜⵉⵜ/i.test(transcribed)) symptoms.push('blurredVision')
  const dangerous = dangerIn(transcribed)
  return { systolic, diastolic, symptoms, missing_fields: [systolic == null ? 'systolic' : '', diastolic == null ? 'diastolic' : ''].filter(Boolean), follow_up_question: language === 'ar' ? 'ما قراءة الضغط التالية أو الأعراض التي تشعرين بها؟' : language === 'zgh' ? 'ⵎⴰ ⵉⵍⴰ ⵖ ⵓⵙⵙⵏⵙ ⵏⵏⵎ?' : 'Quelle est la mesure suivante ou quels symptômes ressens-tu ?', reply_text: `${dangerous ? dangerReply(language) + ' ' : ''}${disclaimer(language)}` }
}
function validExtraction(value) {
  return value && (value.systolic === null || Number.isInteger(value.systolic)) && (value.diastolic === null || Number.isInteger(value.diastolic)) && Array.isArray(value.symptoms) && Array.isArray(value.missing_fields) && typeof value.follow_up_question === 'string' && typeof value.reply_text === 'string'
}

async function voice(request, response) {
  const input = await body(request)
  const transcribedText = typeof input.text === 'string' ? input.text.trim().slice(0, 10_000) : ''
  const language = languageOf(input.language)
  if (!transcribedText) return json(response, 400, { error: 'text is required' })
  const fallback = fallbackExtraction(transcribedText, language)
  let result = fallback
  try {
    const llmResult = await invokeLLM({
      responseFormat: responseSchema,
      messages: [
        { role: 'system', content: 'Extract pregnancy check-in data only. Never diagnose and never produce a risk level. Return only the strict JSON schema. Keep symptoms as short English identifiers. Rephrase advice in the requested language. Always include the exact disclaimer meaning: screening and alert tool, not a diagnosis. If danger signs are present, tell the user to contact the midwife or go to the health center.' },
        { role: 'user', content: JSON.stringify({ language, transcribed_text: transcribedText }) },
      ],
    })
    if (validExtraction(llmResult)) result = llmResult
  } catch {
    result = fallback
  }
  const dangerous = dangerIn(`${transcribedText} ${result.symptoms.join(' ')}`)
  result = { ...result, systolic: result.systolic == null ? fallback.systolic : result.systolic, diastolic: result.diastolic == null ? fallback.diastolic : result.diastolic, symptoms: [...new Set(result.symptoms.map(String))], missing_fields: [...new Set(result.missing_fields.map(String))], reply_text: `${dangerous ? dangerReply(language) + ' ' : ''}${result.reply_text.replace(/screening and alert tool, not a diagnosis|outil de dépistage et d’alerte, pas un diagnostic\.?|أداة للفحص والتنبيه، وليست تشخيصاً\.?/gi, '').trim()} ${disclaimer(language)}`.trim() }
  return json(response, 200, result)
}

async function tts(request, response) {
  const input = await body(request)
  if (typeof input.text !== 'string' || !input.text.trim()) return json(response, 400, { error: 'text is required' })
  if (input.language !== 'ar') return json(response, 400, { error: 'Arabic TTS only' })
  try {
    const audio = await synthesizeSpeech({ text: input.text.slice(0, 5_000), language: 'ar' })
    response.writeHead(200, { 'Content-Type': 'audio/mpeg', 'Cache-Control': 'no-store' })
    response.end(audio)
  } catch {
    json(response, 503, { error: 'Arabic neural TTS unavailable; use browser fallback' })
  }
}

async function staticFile(request, response) {
  const pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname)
  const requested = pathname === '/' ? '/index.html' : pathname
  const file = normalize(join(dist, requested))
  if (!file.startsWith(dist) || !existsSync(file) || !(await stat(file)).isFile()) {
    const index = join(dist, 'index.html')
    return createReadStream(index).pipe(response)
  }
  const contentTypes = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon' }
  response.writeHead(200, { 'Content-Type': contentTypes[extname(file)] || 'application/octet-stream' })
  createReadStream(file).pipe(response)
}

createServer(async (request, response) => {
  try {
    if (request.method === 'POST' && request.url === '/api/voice') return await voice(request, response)
    if (request.method === 'POST' && request.url === '/api/tts') return await tts(request, response)
    if (request.method === 'GET') return await staticFile(request, response)
    json(response, 404, { error: 'not found' })
  } catch (error) {
    json(response, 400, { error: error instanceof Error ? error.message : 'invalid request' })
  }
}).listen(port, '0.0.0.0', () => console.log(`MaternaCare server listening on ${port}`))
