import PasswordStrength from '../components/tools/PasswordStrength.jsx'
import JwtTool from '../components/tools/JwtTool.jsx'
import JsonTool from '../components/tools/JsonTool.jsx'
import RegexTester from '../components/tools/RegexTester.jsx'
import ColorFormatConverter from '../components/tools/ColorFormatConverter.jsx'
import TextToSlug from '../components/tools/TextToSlug.jsx'
import UiGenerator from '../components/tools/UiGenerator.jsx'
import UnderpaidCalculator from '../components/tools/UnderpaidCalculator.jsx'
import Base64Tool from './components/Base64Tool.jsx'
import UrlTool from './components/UrlTool.jsx'
import MarkdownPreviewer from './components/MarkdownPreviewer.jsx'
import DiffChecker from './components/DiffChecker.jsx'
import UuidGenerator from './components/UuidGenerator.jsx'
import WordCounter from './components/WordCounter.jsx'
import CssUnitConverter from './components/CssUnitConverter.jsx'
import TimestampConverter from './components/TimestampConverter.jsx'
import HtmlEntityTool from './components/HtmlEntityTool.jsx'
import CronParser from './components/CronParser.jsx'

const tools = [
  {
    slug: 'json-formatter',
    name: 'JSON Formatter',
    description: 'Format, validate & syntax highlight JSON',
    icon: '{}',
    component: JsonTool,
    metaDescription: 'Free online JSON formatter and validator. Paste ugly JSON and get clean, syntax-highlighted output instantly.',
  },
  {
    slug: 'regex-tester',
    name: 'Regex Tester',
    description: 'Live pattern matching with highlights',
    icon: '.*',
    component: RegexTester,
    metaDescription: 'Test regular expressions online in real-time with live match highlighting, group capture, and flag toggles.',
  },
  {
    slug: 'color-converter',
    name: 'Color Converter',
    description: 'HEX, RGB, HSL, OKLCH & contrast',
    icon: '#',
    component: ColorFormatConverter,
    metaDescription: 'Convert colors between HEX, RGB, HSL, OKLCH, and OKLAB. Check WCAG contrast ratios with AA/AAA grading.',
  },
  {
    slug: 'password-strength',
    name: 'Password Strength',
    description: 'Real-time entropy & crack time',
    icon: '***',
    component: PasswordStrength,
    metaDescription: 'Check password strength in real-time with entropy calculation, crack time estimation, and character set analysis.',
  },
  {
    slug: 'jwt-tool',
    name: 'JWT Tool',
    description: 'Decode & encode JSON Web Tokens',
    icon: 'JWT',
    component: JwtTool,
    metaDescription: 'Decode, inspect, and encode JSON Web Tokens (JWT). Verify HMAC signatures and examine header and payload claims.',
  },
  {
    slug: 'text-to-slug',
    name: 'Text to Slug',
    description: 'SEO-friendly slug builder',
    icon: 'SLG',
    component: TextToSlug,
    metaDescription: 'Convert any text into a URL-friendly SEO slug. Clean, lowercase, hyphen-separated output ready for your URLs.',
  },
  {
    slug: 'ui-kit-generator',
    name: 'UI Kit Generator',
    description: 'Theme preview with accent color',
    icon: 'UI',
    component: UiGenerator,
    metaDescription: 'Generate a live UI kit preview with customizable accent colors. Preview cards, tables, buttons, and CSS variables.',
  },
  {
    slug: 'underpaid-calculator',
    name: 'Underpaid Calculator',
    description: 'Salary breakdown tool',
    icon: '$$',
    component: UnderpaidCalculator,
    metaDescription: 'Calculate your salary breakdown per hour, day, week, and month. See your true hourly worth.',
  },
  {
    slug: 'base64',
    name: 'Base64 Encoder / Decoder',
    description: 'Encode and decode Base64 strings',
    icon: 'b64',
    component: Base64Tool,
    metaDescription: 'Encode text to Base64 or decode Base64 back to readable text. Real-time conversion with error detection.',
  },
  {
    slug: 'url-encoder',
    name: 'URL Encoder / Decoder',
    description: 'Encode and decode URL components',
    icon: 'URL',
    component: UrlTool,
    metaDescription: 'Encode text for safe URL usage or decode URL-encoded strings. Real-time conversion with error handling.',
  },
  {
    slug: 'markdown-previewer',
    name: 'Markdown Previewer',
    description: 'Write Markdown and preview rendered HTML live',
    icon: 'MD',
    component: MarkdownPreviewer,
    metaDescription: 'Write Markdown on the left and see the rendered HTML preview on the right. Supports GFM with syntax-highlighted code blocks.',
  },
  {
    slug: 'diff-checker',
    name: 'Diff Checker',
    description: 'Compare two texts side by side',
    icon: '+-',
    component: DiffChecker,
    metaDescription: 'Compare two blocks of text and see added, removed, and unchanged lines highlighted in color.',
  },
  {
    slug: 'uuid-generator',
    name: 'UUID Generator',
    description: 'Generate UUID v4 identifiers',
    icon: 'UiD',
    component: UuidGenerator,
    metaDescription: 'Generate random UUID v4 identifiers. Supports single generation and bulk generation up to 100 UUIDs.',
  },
  {
    slug: 'word-counter',
    name: 'Word & Character Counter',
    description: 'Count words, chars, sentences & reading time',
    icon: 'Wc',
    component: WordCounter,
    metaDescription: 'Count words, characters (with and without spaces), sentences, paragraphs, and estimated reading and speaking time.',
  },
  {
    slug: 'css-unit-converter',
    name: 'CSS Unit Converter',
    description: 'Convert px, rem, em, vh, vw, pt, cm, mm',
    icon: 'px',
    component: CssUnitConverter,
    metaDescription: 'Convert between CSS units: px, rem, em, vh, vw, pt, cm, and mm. Configurable base font size and viewport dimensions.',
  },
  {
    slug: 'timestamp-converter',
    name: 'Timestamp Converter',
    description: 'Convert between Unix timestamps and dates',
    icon: 'TS',
    component: TimestampConverter,
    metaDescription: 'Convert Unix timestamps to human-readable dates and vice versa. See local time, UTC, relative time, and ISO 8601 formats.',
  },
  {
    slug: 'html-entity',
    name: 'HTML Entity Encoder / Decoder',
    description: 'Encode and decode HTML entities',
    icon: '&;',
    component: HtmlEntityTool,
    metaDescription: 'Encode special characters to HTML entities or decode them back. Handles &, <, >, ", and \' characters.',
  },
  {
    slug: 'cron-parser',
    name: 'Cron Expression Parser',
    description: 'Parse cron expressions and preview next runs',
    icon: '*',
    component: CronParser,
    metaDescription: 'Parse 5-field cron expressions into plain English descriptions. Preview the next 5 scheduled run times.',
  },
]

export default tools
