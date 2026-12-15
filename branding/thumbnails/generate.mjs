/**
 * Generates homogeneous 1280x720 YouTube thumbnails for learnalgorithms.dev chapters.
 *
 * Usage:
 *   node branding/thumbnails/generate.mjs
 *
 * Outputs SVG + PNG (1280x720) files in branding/thumbnails/out/.
 * Requires Microsoft Edge or Chrome installed locally for SVG -> PNG rasterization.
 */
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT_DIR = path.join(__dirname, 'out');
fs.mkdirSync(OUT_DIR, {recursive: true});

const BRAND_LOGO = `
  <g transform="translate(0 0)">
    <rect width="56" height="56" rx="13" fill="#2e8555"/>
    <g transform="scale(0.875)">
      <g stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" fill="none" opacity="0.55">
        <path d="M32 15 L19 32 M19 32 L12 49 M19 32 L26 49 M45 32 L52 49"/>
      </g>
      <g stroke="#ffd166" stroke-width="3.8" stroke-linecap="round" fill="none">
        <path d="M32 15 L45 32 L38 49"/>
      </g>
      <g fill="#ffffff" opacity="0.9">
        <circle cx="19" cy="32" r="4.6"/>
        <circle cx="12" cy="49" r="4.2"/>
        <circle cx="26" cy="49" r="4.2"/>
        <circle cx="52" cy="49" r="4.2"/>
      </g>
      <g fill="#ffd166">
        <circle cx="32" cy="15" r="5.4"/>
        <circle cx="45" cy="32" r="4.8"/>
        <circle cx="38" cy="49" r="4.6"/>
      </g>
    </g>
  </g>
`;

const CHAPTERS = [
  {
    slug: 'greedy-algorithms',
    titleLines: ['Greedy', 'Algorithms'],
    url: 'learnalgorithms.dev/concepts/greedy-algorithms',
    artwork: `
      <!-- Subtle decorative coin rings in background -->
      <g opacity="0.14" stroke="#ffd166" fill="none">
        <circle cx="965" cy="325" r="215" stroke-width="1.5" stroke-dasharray="6 10"/>
        <circle cx="965" cy="325" r="155" stroke-width="1"/>
      </g>

      <!-- Decision tree: discarded branches (muted emerald, dashed) -->
      <g stroke="#4fd18b" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.28" stroke-dasharray="8 8">
        <!-- From root (965, 130) to discarded left (835, 255) -->
        <path d="M965 130 L835 255"/>
        <path d="M835 255 L765 385"/>
        <path d="M835 255 L885 385"/>
        <!-- From level-1 chosen (1075, 255) to discarded right (1165, 385) -->
        <path d="M1075 255 L1165 385"/>
        <!-- From level-2 chosen (995, 385) to discarded left (910, 515) -->
        <path d="M995 385 L910 515"/>
      </g>

      <!-- Discarded nodes -->
      <g fill="#163323" stroke="#4fd18b" stroke-width="2.5" opacity="0.55">
        <circle cx="835" cy="255" r="24"/>
        <circle cx="765" cy="385" r="20"/>
        <circle cx="885" cy="385" r="20"/>
        <circle cx="1165" cy="385" r="22"/>
        <circle cx="910" cy="515" r="22"/>
      </g>
      <!-- Subtle X marks on pruned/skipped sibling choices -->
      <g stroke="#6ee7a8" stroke-width="2.5" stroke-linecap="round" opacity="0.45">
        <path d="M828 248 L842 262 M842 248 L828 262"/>
        <path d="M1158 378 L1172 392 M1172 378 L1158 392"/>
        <path d="M903 508 L917 522 M917 508 L903 522"/>
      </g>

      <!-- Glowing greedy path (irrevocable locally best choices) -->
      <g filter="url(#goldGlow)">
        <path d="M965 130 L1075 255 L995 385 L1085 515"
              stroke="#ffd166" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </g>

      <!-- Directional chevrons along the greedy path -->
      <g fill="#ffd166" opacity="0.95">
        <circle cx="965" cy="130" r="32" fill="#173524" stroke="#ffd166" stroke-width="5"/>
        <circle cx="965" cy="130" r="12" fill="#ffd166"/>

        <circle cx="1075" cy="255" r="32" fill="#173524" stroke="#ffd166" stroke-width="5"/>
        <circle cx="1075" cy="255" r="13" fill="#ffd166"/>

        <circle cx="995" cy="385" r="32" fill="#173524" stroke="#ffd166" stroke-width="5"/>
        <circle cx="995" cy="385" r="13" fill="#ffd166"/>

        <!-- Final selected greedy optimum node (star/coin accent) -->
        <circle cx="1085" cy="515" r="40" fill="#ffd166" filter="url(#goldGlow)"/>
        <circle cx="1085" cy="515" r="31" fill="none" stroke="#0f1e14" stroke-width="3" opacity="0.35"/>
        <path d="M1071 515 L1081 525 L1101 503" stroke="#0f1e14" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </g>

      <!-- Floating stylized gold coin stack accent (top-right) -->
      <g transform="translate(1115 105)" opacity="0.9">
        <ellipse cx="38" cy="48" rx="34" ry="11" fill="#2e8555" stroke="#4fd18b" stroke-width="2"/>
        <ellipse cx="38" cy="34" rx="34" ry="11" fill="#1f5c3a" stroke="#4fd18b" stroke-width="2"/>
        <ellipse cx="38" cy="20" rx="34" ry="11" fill="#ffd166" stroke="#fff3c4" stroke-width="2"/>
      </g>
    `,
  },
  {
    slug: 'brute-force',
    titleLines: ['Brute', 'Force'],
    url: 'learnalgorithms.dev/concepts/brute-force',
    artwork: `
      <!-- Subtle concentric search-space rings -->
      <g opacity="0.14" stroke="#4fd18b" fill="none">
        <circle cx="965" cy="330" r="220" stroke-width="1.5" stroke-dasharray="6 10"/>
        <circle cx="965" cy="330" r="150" stroke-width="1"/>
      </g>

      <!-- Full exhaustive combinatorial tree: every branch explored -->
      <g stroke="#4fd18b" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.65">
        <!-- Level 0 (965, 130) -> Level 1 -->
        <path d="M965 130 L815 265"/>
        <path d="M965 130 L965 265"/>
        <path d="M965 130 L1115 265"/>

        <!-- Level 1 -> Level 2 (9 leaves / 6 visible balanced leaves) -->
        <path d="M815 265 L750 405"/>
        <path d="M815 265 L845 405"/>
        <path d="M965 265 L925 405"/>
        <path d="M965 265 L1010 405"/>
        <path d="M1115 265 L1095 405"/>
        <path d="M1115 265 L1180 405"/>
      </g>

      <!-- Highlighted winning path discovered after checking candidates -->
      <g filter="url(#goldGlow)">
        <path d="M965 130 L965 265 L1010 405"
              stroke="#ffd166" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </g>

      <!-- Root & Level-1 nodes -->
      <g>
        <circle cx="965" cy="130" r="28" fill="#173524" stroke="#ffd166" stroke-width="4.5"/>
        <circle cx="965" cy="130" r="10" fill="#ffd166"/>

        <circle cx="815" cy="265" r="24" fill="#173524" stroke="#4fd18b" stroke-width="3.5"/>
        <circle cx="815" cy="265" r="8" fill="#4fd18b"/>

        <circle cx="965" cy="265" r="25" fill="#173524" stroke="#ffd166" stroke-width="4.5"/>
        <circle cx="965" cy="265" r="9" fill="#ffd166"/>

        <circle cx="1115" cy="265" r="24" fill="#173524" stroke="#4fd18b" stroke-width="3.5"/>
        <circle cx="1115" cy="265" r="8" fill="#4fd18b"/>
      </g>

      <!-- Level-2 tested leaves: rejected candidates with X -->
      <g fill="#163323" stroke="#4fd18b" stroke-width="3">
        <circle cx="750" cy="405" r="22"/>
        <circle cx="845" cy="405" r="22"/>
        <circle cx="925" cy="405" r="22"/>
        <circle cx="1095" cy="405" r="22"/>
        <circle cx="1180" cy="405" r="22"/>
      </g>
      <g stroke="#8ee6b3" stroke-width="3" stroke-linecap="round" opacity="0.75">
        <path d="M743 398 L757 412 M757 398 L743 412"/>
        <path d="M838 398 L852 412 M852 398 L838 412"/>
        <path d="M918 398 L932 412 M932 398 L918 412"/>
        <path d="M1088 398 L1102 412 M1102 398 L1088 412"/>
        <path d="M1173 398 L1187 412 M1187 398 L1173 412"/>
      </g>

      <!-- Matching leaf node in glowing gold -->
      <g filter="url(#goldGlow)">
        <circle cx="1010" cy="405" r="28" fill="#ffd166"/>
        <path d="M999 405 L1007 413 L1022 396" stroke="#0f1e14" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </g>

      <!-- Bottom-center combination dial / padlock badge (testing every combination) -->
      <g transform="translate(865 480)">
        <rect x="0" y="0" width="200" height="72" rx="16" fill="#132b1d" stroke="#2e8555" stroke-width="2.5"/>
        <!-- 4 combination slots -->
        <rect x="16" y="14" width="36" height="44" rx="8" fill="#0b1810" stroke="#4fd18b" stroke-width="1.5"/>
        <rect x="60" y="14" width="36" height="44" rx="8" fill="#0b1810" stroke="#4fd18b" stroke-width="1.5"/>
        <rect x="104" y="14" width="36" height="44" rx="8" fill="#0b1810" stroke="#ffd166" stroke-width="2"/>
        <rect x="148" y="14" width="36" height="44" rx="8" fill="#0b1810" stroke="#4fd18b" stroke-width="1.5"/>
        <g font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="24" text-anchor="middle">
          <text x="34" y="44" fill="#8ee6b3">0</text>
          <text x="78" y="44" fill="#8ee6b3">4</text>
          <text x="122" y="44" fill="#ffd166">9</text>
          <text x="166" y="44" fill="#8ee6b3">2</text>
        </g>
      </g>
    `,
  },
  {
    slug: 'parallel-algorithms',
    titleLines: ['Parallel', 'Algorithms'],
    url: 'learnalgorithms.dev/concepts/parallel-algorithms',
    artwork: `
      <!-- Subtle decorative concentric rings -->
      <g opacity="0.14" stroke="#4fd18b" fill="none">
        <circle cx="970" cy="340" r="215" stroke-width="1.5" stroke-dasharray="6 10"/>
        <circle cx="970" cy="340" r="145" stroke-width="1"/>
      </g>

      <!-- Fork / Join parallel execution diagram (4 concurrent lanes/cores) -->
      <!-- Fork edges from top input node (970, 125) to 4 parallel lanes -->
      <g stroke="#4fd18b" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.72">
        <path d="M970 125 C970 185, 790 175, 790 245"/>
        <path d="M970 125 C970 185, 910 175, 910 245"/>
        <path d="M970 125 C970 185, 1030 175, 1030 245"/>
        <path d="M970 125 C970 185, 1150 175, 1150 245"/>
      </g>

      <!-- Join edges from 4 parallel lanes back to bottom result node (970, 545) -->
      <g stroke="#ffd166" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.78">
        <path d="M790 425 C790 490, 970 480, 970 545"/>
        <path d="M910 425 C910 490, 970 480, 970 545"/>
        <path d="M1030 425 C1030 490, 970 480, 970 545"/>
        <path d="M1150 425 C1150 490, 970 480, 970 545"/>
      </g>

      <!-- 4 Parallel Core / Task Capsules executing simultaneously -->
      <g>
        <!-- Lane 1 -->
        <rect x="756" y="245" width="68" height="180" rx="18" fill="#132b1d" stroke="#4fd18b" stroke-width="3"/>
        <rect x="772" y="269" width="36" height="16" rx="6" fill="#4fd18b" opacity="0.9"/>
        <rect x="772" y="299" width="36" height="16" rx="6" fill="#4fd18b" opacity="0.65"/>
        <rect x="772" y="329" width="36" height="16" rx="6" fill="#ffd166" opacity="0.95"/>
        <rect x="772" y="359" width="36" height="16" rx="6" fill="#2e8555" opacity="0.8"/>
        <circle cx="790" cy="400" r="6" fill="#4fd18b"/>

        <!-- Lane 2 -->
        <rect x="876" y="245" width="68" height="180" rx="18" fill="#132b1d" stroke="#ffd166" stroke-width="3"/>
        <rect x="892" y="269" width="36" height="16" rx="6" fill="#ffd166" opacity="0.95"/>
        <rect x="892" y="299" width="36" height="16" rx="6" fill="#4fd18b" opacity="0.85"/>
        <rect x="892" y="329" width="36" height="16" rx="6" fill="#4fd18b" opacity="0.65"/>
        <rect x="892" y="359" width="36" height="16" rx="6" fill="#ffd166" opacity="0.8"/>
        <circle cx="910" cy="400" r="6" fill="#ffd166"/>

        <!-- Lane 3 -->
        <rect x="996" y="245" width="68" height="180" rx="18" fill="#132b1d" stroke="#4fd18b" stroke-width="3"/>
        <rect x="1012" y="269" width="36" height="16" rx="6" fill="#4fd18b" opacity="0.7"/>
        <rect x="1012" y="299" width="36" height="16" rx="6" fill="#ffd166" opacity="0.95"/>
        <rect x="1012" y="329" width="36" height="16" rx="6" fill="#4fd18b" opacity="0.85"/>
        <rect x="1012" y="359" width="36" height="16" rx="6" fill="#2e8555" opacity="0.85"/>
        <circle cx="1030" cy="400" r="6" fill="#4fd18b"/>

        <!-- Lane 4 -->
        <rect x="1116" y="245" width="68" height="180" rx="18" fill="#132b1d" stroke="#ffd166" stroke-width="3"/>
        <rect x="1132" y="269" width="36" height="16" rx="6" fill="#4fd18b" opacity="0.85"/>
        <rect x="1132" y="299" width="36" height="16" rx="6" fill="#4fd18b" opacity="0.65"/>
        <rect x="1132" y="329" width="36" height="16" rx="6" fill="#2e8555" opacity="0.85"/>
        <rect x="1132" y="359" width="36" height="16" rx="6" fill="#ffd166" opacity="0.95"/>
        <circle cx="1150" cy="400" r="6" fill="#ffd166"/>
      </g>

      <!-- Top Fork Node -->
      <g filter="url(#goldGlow)">
        <circle cx="970" cy="125" r="30" fill="#173524" stroke="#4fd18b" stroke-width="5"/>
        <circle cx="970" cy="125" r="11" fill="#4fd18b"/>
      </g>

      <!-- Bottom Join Result Node -->
      <g filter="url(#goldGlow)">
        <circle cx="970" cy="545" r="36" fill="#ffd166"/>
        <circle cx="970" cy="545" r="27" fill="none" stroke="#0f1e14" stroke-width="2.5" opacity="0.35"/>
        <path d="M957 545 L966 554 L984 534" stroke="#0f1e14" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </g>
    `,
  },
  {
    slug: 'branch-and-bound',
    titleLines: ['Branch', 'and Bound'],
    url: 'learnalgorithms.dev/concepts/branch-and-bound',
    artwork: `
      <!-- Subtle concentric rings -->
      <g opacity="0.14" stroke="#4fd18b" fill="none">
        <circle cx="965" cy="335" r="215" stroke-width="1.5" stroke-dasharray="6 10"/>
        <circle cx="965" cy="335" r="145" stroke-width="1"/>
      </g>

      <!-- Pruned branches (cut off because bound >= U) -->
      <g stroke="#4fd18b" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.32" stroke-dasharray="7 7">
        <!-- Left pruned branch from root -->
        <path d="M965 130 L820 265"/>
        <path d="M820 265 L755 395"/>
        <path d="M820 265 L865 395"/>
        <!-- Right pruned branch from level-1 chosen node -->
        <path d="M1085 265 L1175 395"/>
        <!-- Left pruned leaf from level-2 chosen node -->
        <path d="M995 395 L915 520"/>
      </g>

      <!-- Pruned cutoff slashes (visual pruning bars) -->
      <g stroke="#ff8a80" stroke-width="4" stroke-linecap="round" opacity="0.85">
        <path d="M862 192 L898 206"/>
        <path d="M1118 320 L1154 334"/>
        <path d="M936 452 L972 466"/>
      </g>

      <!-- Pruned nodes with bound values exceeding U -->
      <g fill="#132b1d" stroke="#4fd18b" stroke-width="2.5" opacity="0.55">
        <circle cx="820" cy="265" r="26"/>
        <circle cx="755" cy="395" r="18"/>
        <circle cx="865" cy="395" r="18"/>
        <circle cx="1175" cy="395" r="24"/>
        <circle cx="915" cy="520" r="24"/>
      </g>
      <g font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="18" text-anchor="middle" fill="#8ee6b3" opacity="0.7">
        <text x="820" y="271">24</text>
        <text x="1175" y="401">19</text>
        <text x="915" y="526">17</text>
      </g>

      <!-- Best-first explored promising path in glowing gold -->
      <g filter="url(#goldGlow)">
        <path d="M965 130 L1085 265 L995 395 L1080 520"
              stroke="#ffd166" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </g>

      <!-- Active best-first nodes with optimistic lower bounds -->
      <g>
        <circle cx="965" cy="130" r="30" fill="#173524" stroke="#ffd166" stroke-width="5"/>
        <text x="965" y="137" font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="20" text-anchor="middle" fill="#ffd166">10</text>

        <circle cx="1085" cy="265" r="30" fill="#173524" stroke="#ffd166" stroke-width="5"/>
        <text x="1085" y="272" font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="20" text-anchor="middle" fill="#ffd166">12</text>

        <circle cx="995" cy="395" r="30" fill="#173524" stroke="#ffd166" stroke-width="5"/>
        <text x="995" y="402" font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="20" text-anchor="middle" fill="#ffd166">13</text>

        <!-- Optimal solution node -->
        <circle cx="1080" cy="520" r="38" fill="#ffd166" filter="url(#goldGlow)"/>
        <circle cx="1080" cy="520" r="29" fill="none" stroke="#0f1e14" stroke-width="2.5" opacity="0.35"/>
        <path d="M1067 520 L1076 529 L1094 509" stroke="#0f1e14" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </g>

      <!-- Bound threshold badge (top-right) -->
      <g transform="translate(1075 96)">
        <rect x="0" y="0" width="128" height="46" rx="12" fill="#132b1d" stroke="#ffd166" stroke-width="2.5"/>
        <text x="64" y="30" font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="20" text-anchor="middle" fill="#ffd166">U = 14</text>
      </g>
    `,
  },
  {
    slug: 'principles-of-algorithmics',
    titleLines: ['Principles of', 'Algorithmics'],
    titleSize: 84,
    url: 'learnalgorithms.dev/concepts/principles-of-algorithmics',
    artwork: `
      <!-- Subtle concentric rings -->
      <g opacity="0.12" stroke="#4fd18b" fill="none">
        <circle cx="970" cy="340" r="215" stroke-width="1.5" stroke-dasharray="6 10"/>
      </g>

      <!-- Coordinate plane frame -->
      <g stroke="#4fd18b" stroke-width="2.5" stroke-linecap="round" opacity="0.55">
        <!-- Y axis (Time / Cost) -->
        <line x1="770" y1="535" x2="770" y2="120"/>
        <path d="M762 132 L770 118 L778 132" fill="none"/>
        <!-- X axis (Input size n) -->
        <line x1="770" y1="535" x2="1195" y2="535"/>
        <path d="M1183 527 L1197 535 L1183 543" fill="none"/>
      </g>

      <!-- Axis labels -->
      <g font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="18" fill="#8ee6b3" opacity="0.75">
        <text x="742" y="132" text-anchor="end">T(n)</text>
        <text x="1192" y="566" text-anchor="end">n</text>
      </g>

      <!-- Subtle horizontal grid lines inside chart -->
      <g stroke="#4fd18b" stroke-width="1" opacity="0.15" stroke-dasharray="5 7">
        <line x1="770" y1="435" x2="1185" y2="435"/>
        <line x1="770" y1="335" x2="1185" y2="335"/>
        <line x1="770" y1="235" x2="1185" y2="235"/>
      </g>

      <!-- Mathematically accurate Big-O growth-rate curves -->
      <!-- O(log n): flattest slow curve (mint green) -->
      <path d="M770 535 Q845 488 1170 462" stroke="#4fd18b" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0.9"/>
      <!-- O(n): straight linear diagonal (emerald) -->
      <path d="M770 535 L1165 340" stroke="#6be0a0" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0.85"/>
      <!-- O(n log n): slightly steeper curve (soft yellow-green) -->
      <path d="M770 535 Q965 445 1110 230" stroke="#b5f0ce" stroke-width="4.5" stroke-linecap="round" fill="none" opacity="0.8"/>
      <!-- O(n^2): steep quadratic curve (warm gold) -->
      <path d="M770 535 Q910 475 995 155" stroke="#ffd166" stroke-width="5.5" stroke-linecap="round" fill="none" filter="url(#goldGlow)"/>
      <!-- O(2^n): vertical exponential wall (coral/gold dashed) -->
      <path d="M770 535 Q850 518 890 140" stroke="#ff8a80" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="9 6" fill="none" opacity="0.9"/>

      <!-- Curve endpoint nodes -->
      <circle cx="1170" cy="462" r="6" fill="#4fd18b"/>
      <circle cx="1165" cy="340" r="6" fill="#6be0a0"/>
      <circle cx="1110" cy="230" r="6" fill="#b5f0ce"/>
      <circle cx="995" cy="155" r="8" fill="#ffd166" filter="url(#goldGlow)"/>
      <circle cx="890" cy="140" r="6.5" fill="#ff8a80"/>

      <!-- Crisp complexity labels -->
      <g font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="20">
        <text x="1176" y="452" text-anchor="end" fill="#4fd18b">O(log n)</text>
        <text x="1172" y="328" text-anchor="end" fill="#6be0a0">O(n)</text>
        <text x="1122" y="218" text-anchor="start" fill="#b5f0ce">O(n log n)</text>
        <text x="1008" y="152" text-anchor="start" fill="#ffd166">O(n²)</text>
        <text x="898" y="136" text-anchor="start" fill="#ff8a80">O(2ⁿ)</text>
      </g>
    `,
  },
  {
    slug: 'sorting',
    titleLines: ['Sorting'],
    titleSize: 108,
    url: 'learnalgorithms.dev/concepts/sorting',
    artwork: `
      <!-- Subtle concentric rings -->
      <g opacity="0.13" stroke="#4fd18b" fill="none">
        <circle cx="970" cy="355" r="215" stroke-width="1.5" stroke-dasharray="6 10"/>
      </g>

      <!-- Baseline -->
      <line x1="755" y1="535" x2="1195" y2="535" stroke="#4fd18b" stroke-width="2.5" stroke-linecap="round" opacity="0.5"/>

      <!-- Ascending sorted bars (7 bars) with pivot/swap highlight -->
      <!-- Bar 1 -->
      <rect x="772" y="455" width="44" height="80" rx="10" fill="#173524" stroke="#4fd18b" stroke-width="3"/>
      <!-- Bar 2 -->
      <rect x="832" y="405" width="44" height="130" rx="10" fill="#1d4a30" stroke="#4fd18b" stroke-width="3"/>
      <!-- Bar 3 (active swap left — glowing gold) -->
      <rect x="892" y="345" width="44" height="190" rx="10" fill="#ffd166" filter="url(#goldGlow)"/>
      <!-- Bar 4 -->
      <rect x="952" y="295" width="44" height="240" rx="10" fill="#256340" stroke="#4fd18b" stroke-width="3"/>
      <!-- Bar 5 (active swap right / pivot — glowing gold outline) -->
      <rect x="1012" y="240" width="44" height="295" rx="10" fill="#173524" stroke="#ffd166" stroke-width="4" filter="url(#goldGlow)"/>
      <!-- Bar 6 -->
      <rect x="1072" y="185" width="44" height="350" rx="10" fill="#2e8555" stroke="#6be0a0" stroke-width="3"/>
      <!-- Bar 7 -->
      <rect x="1132" y="135" width="44" height="400" rx="10" fill="#3cad6e" stroke="#b5f0ce" stroke-width="3"/>

      <!-- Swap / comparison arc between Bar 3 (x=914) and Bar 5 (x=1034) -->
      <g filter="url(#goldGlow)" stroke="#ffd166" stroke-width="4" stroke-linecap="round" fill="none">
        <path d="M914 318 C914 210, 1034 155, 1034 212"/>
        <!-- Left arrowhead pointing down -->
        <path d="M904 306 L914 320 L924 306"/>
        <!-- Right arrowhead pointing down -->
        <path d="M1024 200 L1034 214 L1044 200"/>
      </g>

      <!-- Subtle ascending trend arrow top-left of bars -->
      <g stroke="#b5f0ce" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.55" stroke-dasharray="6 8">
        <path d="M785 415 L1120 112"/>
      </g>
      <path d="M1104 114 L1122 110 L1116 128" stroke="#b5f0ce" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.65"/>

      <!-- Small index labels below bars -->
      <g font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="16" text-anchor="middle" fill="#8ee6b3" opacity="0.65">
        <text x="794" y="565">0</text>
        <text x="854" y="565">1</text>
        <text x="914" y="565" fill="#ffd166">i</text>
        <text x="974" y="565">3</text>
        <text x="1034" y="565" fill="#ffd166">j</text>
        <text x="1094" y="565">5</text>
        <text x="1154" y="565">6</text>
      </g>
    `,
  },
  {
    slug: 'dynamic-programming',
    titleLines: ['Dynamic', 'Programming'],
    titleSize: 84,
    url: 'learnalgorithms.dev/concepts/dynamic-programming',
    artwork: `
      <!-- Subtle concentric rings -->
      <g opacity="0.12" stroke="#4fd18b" fill="none">
        <circle cx="970" cy="340" r="220" stroke-width="1.5" stroke-dasharray="6 10"/>
      </g>

      <!-- Table row/col header indices -->
      <g font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="18" text-anchor="middle" fill="#8ee6b3" opacity="0.65">
        <text x="830" y="138">0</text>
        <text x="926" y="138">1</text>
        <text x="1022" y="138">2</text>
        <text x="1118" y="138" fill="#ffd166">j</text>
        <text x="758" y="206">0</text>
        <text x="758" y="302">1</text>
        <text x="758" y="398">2</text>
        <text x="758" y="494" fill="#ffd166">i</text>
      </g>

      <!-- 4x4 DP Memoization / Tabulation Grid (Pascal / Edit-Distance style) -->
      <!-- Row 0 (base cases) -->
      <g fill="#132b1d" stroke="#2e8555" stroke-width="2.5">
        <rect x="788" y="158" width="84" height="84" rx="14"/>
        <rect x="884" y="158" width="84" height="84" rx="14"/>
        <rect x="980" y="158" width="84" height="84" rx="14"/>
        <rect x="1076" y="158" width="84" height="84" rx="14"/>
        <!-- Row 1 -->
        <rect x="788" y="254" width="84" height="84" rx="14"/>
        <rect x="884" y="254" width="84" height="84" rx="14" fill="#183926" stroke="#4fd18b"/>
        <rect x="980" y="254" width="84" height="84" rx="14" fill="#183926" stroke="#4fd18b"/>
        <rect x="1076" y="254" width="84" height="84" rx="14"/>
        <!-- Row 2 -->
        <rect x="788" y="350" width="84" height="84" rx="14"/>
        <rect x="884" y="350" width="84" height="84" rx="14" fill="#183926" stroke="#4fd18b"/>
        <!-- Dependency source cells highlighted in gold outline -->
        <rect x="980" y="350" width="84" height="84" rx="14" fill="#1b3f2a" stroke="#ffd166" stroke-width="3"/>
        <rect x="1076" y="350" width="84" height="84" rx="14" fill="#1b3f2a" stroke="#ffd166" stroke-width="3"/>
        <!-- Row 3 -->
        <rect x="788" y="446" width="84" height="84" rx="14"/>
        <rect x="884" y="446" width="84" height="84" rx="14"/>
        <rect x="980" y="446" width="84" height="84" rx="14" fill="#1b3f2a" stroke="#ffd166" stroke-width="3"/>
      </g>

      <!-- Target optimal cell (3,3) glowing gold -->
      <rect x="1076" y="446" width="84" height="84" rx="14" fill="#ffd166" filter="url(#goldGlow)"/>

      <!-- Cell values (clean Pascal / DP table numbers) -->
      <g font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="26" text-anchor="middle">
        <!-- Row 0 -->
        <text x="830" y="209" fill="#6be0a0" opacity="0.65">1</text>
        <text x="926" y="209" fill="#6be0a0" opacity="0.65">1</text>
        <text x="1022" y="209" fill="#6be0a0" opacity="0.65">1</text>
        <text x="1118" y="209" fill="#6be0a0" opacity="0.65">1</text>
        <!-- Row 1 -->
        <text x="830" y="305" fill="#6be0a0" opacity="0.65">1</text>
        <text x="926" y="305" fill="#b5f0ce">2</text>
        <text x="1022" y="305" fill="#b5f0ce">3</text>
        <text x="1118" y="305" fill="#6be0a0" opacity="0.8">4</text>
        <!-- Row 2 -->
        <text x="830" y="401" fill="#6be0a0" opacity="0.65">1</text>
        <text x="926" y="401" fill="#b5f0ce">3</text>
        <text x="1022" y="401" fill="#ffd166">6</text>
        <text x="1118" y="401" fill="#ffd166">10</text>
        <!-- Row 3 -->
        <text x="830" y="497" fill="#6be0a0" opacity="0.65">1</text>
        <text x="926" y="497" fill="#6be0a0" opacity="0.8">4</text>
        <text x="1022" y="497" fill="#ffd166">10</text>
        <text x="1118" y="498" fill="#0f1e14" font-size="28">20</text>
      </g>

      <!-- Glowing dependency arrows into optimal cell (3,3) -->
      <g stroke="#ffd166" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" filter="url(#goldGlow)">
        <!-- From top (2,3) down to (3,3) -->
        <path d="M1118 426 L1118 449"/>
        <!-- From left (3,2) right to (3,3) -->
        <path d="M1056 488 L1079 488"/>
        <!-- From diag (2,2) to (3,3) -->
        <path d="M1052 422 L1079 449"/>
      </g>
    `,
  },
  {
    slug: 'mathematical-background',
    titleLines: ['Mathematical', 'Background'],
    titleSize: 84,
    url: 'learnalgorithms.dev/concepts/mathematical-background',
    artwork: `
      <!-- Subtle concentric rings -->
      <g opacity="0.13" stroke="#4fd18b" fill="none">
        <circle cx="970" cy="340" r="218" stroke-width="1.5" stroke-dasharray="6 10"/>
        <circle cx="970" cy="340" r="142" stroke-width="1"/>
      </g>

      <!-- Connecting proof/structure lines between the 4 math cards -->
      <g stroke="#4fd18b" stroke-width="3" stroke-linecap="round" opacity="0.45" stroke-dasharray="6 7">
        <line x1="875" y1="225" x2="1065" y2="225"/>
        <line x1="875" y1="455" x2="1065" y2="455"/>
        <line x1="875" y1="225" x2="875" y2="455"/>
        <line x1="1065" y1="225" x2="1065" y2="455"/>
      </g>

      <!-- Card 1 (top-left): Summation Σ (glowing gold highlight) -->
      <g transform="translate(765 135)">
        <rect x="0" y="0" width="186" height="170" rx="20" fill="#173524" stroke="#ffd166" stroke-width="3.5" filter="url(#goldGlow)"/>
        <text x="93" y="96" font-family="Georgia, 'Times New Roman', serif" font-weight="700" font-size="78" text-anchor="middle" fill="#ffd166">Σ</text>
        <text x="93" y="142" font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="19" text-anchor="middle" fill="#b5f0ce">n(n+1) / 2</text>
      </g>

      <!-- Card 2 (top-right): Logarithms log₂ n -->
      <g transform="translate(990 135)">
        <rect x="0" y="0" width="186" height="170" rx="20" fill="#132b1d" stroke="#4fd18b" stroke-width="3"/>
        <text x="93" y="92" font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="44" text-anchor="middle" fill="#4fd18b">log₂ n</text>
        <text x="93" y="142" font-family="Consolas, 'JetBrains Mono', monospace" font-weight="600" font-size="18" text-anchor="middle" fill="#8ee6b3" opacity="0.85">halving steps</text>
      </g>

      <!-- Card 3 (bottom-left): Factorials / Stirling -->
      <g transform="translate(765 365)">
        <rect x="0" y="0" width="186" height="170" rx="20" fill="#132b1d" stroke="#4fd18b" stroke-width="3"/>
        <text x="93" y="94" font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="56" text-anchor="middle" fill="#6be0a0">n!</text>
        <text x="93" y="142" font-family="Consolas, 'JetBrains Mono', monospace" font-weight="600" font-size="18" text-anchor="middle" fill="#8ee6b3" opacity="0.85">Θ(n log n)</text>
      </g>

      <!-- Card 4 (bottom-right): Recurrences T(n) -->
      <g transform="translate(990 365)">
        <rect x="0" y="0" width="186" height="170" rx="20" fill="#173524" stroke="#ffd166" stroke-width="3"/>
        <text x="93" y="88" font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="40" text-anchor="middle" fill="#ffd166">T(n)</text>
        <text x="93" y="138" font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="18" text-anchor="middle" fill="#b5f0ce">2T(n/2) + n</text>
      </g>

      <!-- Center golden connector node -->
      <circle cx="970" cy="340" r="18" fill="#ffd166" filter="url(#goldGlow)"/>
      <circle cx="970" cy="340" r="7" fill="#0f1e14"/>
    `,
  },
  {
    slug: 'backtracking',
    titleLines: ['Backtracking'],
    titleSize: 88,
    url: 'learnalgorithms.dev/concepts/backtracking',
    artwork: `
      <!-- Subtle concentric rings -->
      <g opacity="0.13" stroke="#4fd18b" fill="none">
        <circle cx="965" cy="340" r="215" stroke-width="1.5" stroke-dasharray="6 10"/>
        <circle cx="965" cy="340" r="145" stroke-width="1"/>
      </g>

      <!-- Explored dead-end DFS path (left branch: choose -> hit dead end -> unchoose) -->
      <g stroke="#ff8a80" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.72" stroke-dasharray="7 7">
        <path d="M965 130 L835 265 L770 405"/>
        <path d="M835 265 L895 405"/>
      </g>

      <!-- Curved BACKTRACK return arrow (from dead end back up to parent!) -->
      <g stroke="#ff8a80" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.92">
        <path d="M792 382 C812 315, 862 245, 932 162"/>
        <path d="M915 164 L934 160 L931 179"/>
      </g>

      <!-- Unexplored / secondary right sibling branch -->
      <g stroke="#4fd18b" stroke-width="3.5" stroke-linecap="round" fill="none" opacity="0.4" stroke-dasharray="6 7">
        <path d="M1085 265 L1175 405"/>
        <path d="M1015 405 L930 520"/>
      </g>

      <!-- Successful DFS path after backtracking (right branch -> glowing gold) -->
      <g filter="url(#goldGlow)">
        <path d="M965 130 L1085 265 L1015 405 L1095 520"
              stroke="#ffd166" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </g>

      <!-- Dead-end nodes with coral X -->
      <g fill="#1c1d1f" stroke="#ff8a80" stroke-width="3">
        <circle cx="835" cy="265" r="24" fill="#162920"/>
        <circle cx="770" cy="405" r="24" fill="#162920"/>
        <circle cx="895" cy="405" r="22" fill="#162920"/>
      </g>
      <g stroke="#ff8a80" stroke-width="3.5" stroke-linecap="round">
        <path d="M762 397 L778 413 M778 397 L762 413"/>
        <path d="M888 398 L902 412 M902 398 L888 412"/>
      </g>

      <!-- Secondary pruned nodes -->
      <g fill="#132b1d" stroke="#4fd18b" stroke-width="2.5" opacity="0.55">
        <circle cx="1175" cy="405" r="21"/>
        <circle cx="930" cy="520" r="21"/>
      </g>

      <!-- Active solution path nodes -->
      <g>
        <circle cx="965" cy="130" r="30" fill="#173524" stroke="#ffd166" stroke-width="5"/>
        <circle cx="965" cy="130" r="11" fill="#ffd166"/>

        <circle cx="1085" cy="265" r="28" fill="#173524" stroke="#ffd166" stroke-width="4.5"/>
        <circle cx="1085" cy="265" r="10" fill="#ffd166"/>

        <circle cx="1015" cy="405" r="28" fill="#173524" stroke="#ffd166" stroke-width="4.5"/>
        <circle cx="1015" cy="405" r="10" fill="#ffd166"/>

        <!-- Final valid solution node -->
        <circle cx="1095" cy="520" r="38" fill="#ffd166" filter="url(#goldGlow)"/>
        <circle cx="1095" cy="520" r="29" fill="none" stroke="#0f1e14" stroke-width="2.5" opacity="0.35"/>
        <path d="M1082 520 L1091 529 L1109 509" stroke="#0f1e14" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </g>
    `,
  },
  {
    slug: 'divide-and-conquer',
    titleLines: ['Divide and', 'Conquer'],
    titleSize: 92,
    url: 'learnalgorithms.dev/concepts/divide-and-conquer',
    artwork: `
      <!-- Subtle concentric rings -->
      <g opacity="0.13" stroke="#4fd18b" fill="none">
        <circle cx="970" cy="340" r="220" stroke-width="1.5" stroke-dasharray="6 10"/>
        <circle cx="970" cy="340" r="145" stroke-width="1"/>
      </g>

      <!-- DIVIDE arrows (top-down splitting, emerald) -->
      <g stroke="#4fd18b" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.8">
        <!-- Level 0 (970, 162) -> Level 1 (840, 218) & (1100, 218) -->
        <path d="M930 162 L852 214"/>
        <path d="M852 200 L850 215 L865 213"/>
        <path d="M1010 162 L1088 214"/>
        <path d="M1075 213 L1090 215 L1088 200"/>

        <!-- Level 1 -> Level 2 (4 base-case subproblems) -->
        <path d="M815 266 L782 314"/>
        <path d="M865 266 L898 314"/>
        <path d="M1075 266 L1042 314"/>
        <path d="M1125 266 L1158 314"/>
      </g>

      <!-- COMBINE arrows (bottom-up merging, glowing gold) -->
      <g stroke="#ffd166" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity="0.9" filter="url(#goldGlow)">
        <!-- Level 2 -> Level 3 (2 merged halves) -->
        <path d="M782 368 L815 416"/>
        <path d="M898 368 L865 416"/>
        <path d="M1042 368 L1075 416"/>
        <path d="M1158 368 L1125 416"/>

        <!-- Level 3 -> Level 4 (final combined solution) -->
        <path d="M852 466 L930 518"/>
        <path d="M1088 466 L1010 518"/>
      </g>

      <!-- Level 0: Original problem of size n -->
      <g>
        <rect x="830" y="114" width="280" height="46" rx="12" fill="#132b1d" stroke="#4fd18b" stroke-width="3"/>
        <!-- Internal array segment dividers -->
        <g stroke="#2e8555" stroke-width="2" opacity="0.7">
          <line x1="865" y1="120" x2="865" y2="154"/>
          <line x1="900" y1="120" x2="900" y2="154"/>
          <line x1="935" y1="120" x2="935" y2="154"/>
          <line x1="1005" y1="120" x2="1005" y2="154"/>
          <line x1="1040" y1="120" x2="1040" y2="154"/>
          <line x1="1075" y1="120" x2="1075" y2="154"/>
        </g>
        <!-- Center golden split cut -->
        <line x1="970" y1="104" x2="970" y2="170" stroke="#ffd166" stroke-width="3.5" stroke-dasharray="5 4"/>
      </g>

      <!-- Level 1: Two n/2 subproblems -->
      <g fill="#163323" stroke="#4fd18b" stroke-width="3">
        <rect x="762" y="218" width="156" height="44" rx="11"/>
        <rect x="1022" y="218" width="156" height="44" rx="11"/>
      </g>
      <g font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="20" text-anchor="middle" fill="#b5f0ce">
        <text x="840" y="247">n / 2</text>
        <text x="1100" y="247">n / 2</text>
      </g>

      <!-- Level 2: Four solved base-case subproblems (Conquer) -->
      <g fill="#173524" stroke="#6be0a0" stroke-width="3">
        <rect x="736" y="318" width="78" height="46" rx="11"/>
        <rect x="866" y="318" width="78" height="46" rx="11"/>
        <rect x="996" y="318" width="78" height="46" rx="11"/>
        <rect x="1126" y="318" width="78" height="46" rx="11"/>
      </g>
      <g font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="19" text-anchor="middle" fill="#ffd166">
        <text x="775" y="348">n/4</text>
        <text x="905" y="348">n/4</text>
        <text x="1035" y="348">n/4</text>
        <text x="1165" y="348">n/4</text>
      </g>

      <!-- Level 3: Two combined sub-solutions -->
      <g fill="#193c28" stroke="#ffd166" stroke-width="3">
        <rect x="762" y="418" width="156" height="44" rx="11"/>
        <rect x="1022" y="418" width="156" height="44" rx="11"/>
      </g>
      <!-- Mini sorted bars inside merged halves -->
      <g fill="#ffd166" opacity="0.85">
        <rect x="786" y="446" width="16" height="10" rx="3"/>
        <rect x="810" y="439" width="16" height="17" rx="3"/>
        <rect x="834" y="432" width="16" height="24" rx="3"/>
        <rect x="858" y="426" width="16" height="30" rx="3"/>
        <rect x="882" y="422" width="16" height="34" rx="3"/>

        <rect x="1046" y="446" width="16" height="10" rx="3"/>
        <rect x="1070" y="439" width="16" height="17" rx="3"/>
        <rect x="1094" y="432" width="16" height="24" rx="3"/>
        <rect x="1118" y="426" width="16" height="30" rx="3"/>
        <rect x="1142" y="422" width="16" height="34" rx="3"/>
      </g>

      <!-- Level 4: Final combined solution bar (glowing gold) -->
      <g filter="url(#goldGlow)">
        <rect x="830" y="520" width="280" height="50" rx="14" fill="#ffd166"/>
        <rect x="836" y="526" width="268" height="38" rx="10" fill="none" stroke="#0f1e14" stroke-width="2" opacity="0.28"/>
        <path d="M956 545 L966 555 L986 534" stroke="#0f1e14" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </g>
    `,
  },
  {
    slug: 'synthesis',
    titleLines: ['Choosing a', 'Technique'],
    titleSize: 90,
    url: 'learnalgorithms.dev/concepts/synthesis',
    artwork: `
      <!-- Subtle concentric compass rings -->
      <g opacity="0.14" stroke="#4fd18b" fill="none">
        <circle cx="970" cy="340" r="220" stroke-width="1.5" stroke-dasharray="6 10"/>
        <circle cx="970" cy="340" r="145" stroke-width="1"/>
        <circle cx="970" cy="340" r="78" stroke-width="1" stroke-dasharray="4 6"/>
      </g>

      <!-- Spokes from central decision compass to candidate techniques -->
      <g stroke="#4fd18b" stroke-width="3" stroke-linecap="round" opacity="0.45" stroke-dasharray="6 7">
        <!-- Top: D&C -->
        <line x1="970" y1="286" x2="970" y2="178"/>
        <!-- Top-Left: Brute Force -->
        <line x1="922" y1="312" x2="862" y2="274"/>
        <!-- Bottom-Left: Backtrack -->
        <line x1="922" y1="368" x2="862" y2="406"/>
        <!-- Bottom: B&B -->
        <line x1="970" y1="394" x2="970" y2="502"/>
        <!-- Bottom-Right: Greedy -->
        <line x1="1018" y1="368" x2="1078" y2="406"/>
      </g>

      <!-- Glowing golden selection ray to best-fit technique (Top-Right: DP) -->
      <g filter="url(#goldGlow)">
        <line x1="1016" y1="313" x2="1082" y2="274" stroke="#ffd166" stroke-width="6.5" stroke-linecap="round"/>
      </g>

      <!-- Candidate technique pills (5 emerald cards) -->
      <g fill="#132b1d" stroke="#4fd18b" stroke-width="2.8">
        <!-- Top: D&C -->
        <rect x="905" y="126" width="130" height="50" rx="14"/>
        <!-- Top-Left: Brute Force -->
        <rect x="733" y="220" width="150" height="50" rx="14"/>
        <!-- Bottom-Left: Backtrack -->
        <rect x="733" y="410" width="150" height="50" rx="14"/>
        <!-- Bottom: B&B -->
        <rect x="905" y="504" width="130" height="50" rx="14"/>
        <!-- Bottom-Right: Greedy -->
        <rect x="1067" y="410" width="130" height="50" rx="14"/>
      </g>

      <g font-family="Consolas, 'JetBrains Mono', monospace" font-weight="700" font-size="18.5" text-anchor="middle" fill="#b5f0ce">
        <text x="970" y="157">D&amp;C</text>
        <text x="808" y="251">Brute Force</text>
        <text x="808" y="441">Backtrack</text>
        <text x="970" y="535">B&amp;B</text>
        <text x="1132" y="441">Greedy</text>
      </g>

      <!-- Selected optimal technique pill (Top-Right: DP, glowing gold) -->
      <g filter="url(#goldGlow)">
        <rect x="1067" y="218" width="130" height="54" rx="15" fill="#ffd166"/>
        <rect x="1073" y="224" width="118" height="42" rx="11" fill="none" stroke="#0f1e14" stroke-width="2" opacity="0.28"/>
        <text x="1132" y="252" font-family="Consolas, 'JetBrains Mono', monospace" font-weight="800" font-size="22" text-anchor="middle" fill="#0f1e14">DP</text>
      </g>
      <!-- Checkmark badge on selected pill -->
      <g>
        <circle cx="1194" cy="220" r="15" fill="#173524" stroke="#ffd166" stroke-width="3"/>
        <path d="M1187 220 L1192 225 L1201 215" stroke="#ffd166" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      </g>

      <!-- Central Algorithmic Decision Compass -->
      <g>
        <circle cx="970" cy="340" r="54" fill="#173524" stroke="#ffd166" stroke-width="4.5" filter="url(#goldGlow)"/>
        <circle cx="970" cy="340" r="42" fill="none" stroke="#4fd18b" stroke-width="1.5" opacity="0.45"/>
        <!-- Cardinal tick marks -->
        <g stroke="#4fd18b" stroke-width="2" stroke-linecap="round" opacity="0.6">
          <line x1="970" y1="296" x2="970" y2="304"/>
          <line x1="970" y1="376" x2="970" y2="384"/>
          <line x1="926" y1="340" x2="934" y2="340"/>
          <line x1="1006" y1="340" x2="1014" y2="340"/>
        </g>
        <!-- Compass needle pointing toward Top-Right (DP) -->
        <g transform="translate(970 340) rotate(60)">
          <polygon points="0,-34 10,0 0,6 -10,0" fill="#ffd166"/>
          <polygon points="0,34 10,0 0,-6 -10,0" fill="#4fd18b" opacity="0.55"/>
          <circle cx="0" cy="0" r="6" fill="#0f1e14" stroke="#ffd166" stroke-width="2.5"/>
        </g>
      </g>
    `,
  },
];

function renderSvg({titleLines, titleSize = 96, url, artwork}) {
  const lineStep = Math.round(titleSize * 1.12);
  const titleYStart = titleLines.length === 1 ? 390 : 325;
  const titleMarkup = titleLines
    .map(
      (line, idx) =>
        `<text x="76" y="${titleYStart + idx * lineStep}" font-family="'Segoe UI', Inter, system-ui, -apple-system, sans-serif" font-weight="800" font-size="${titleSize}" letter-spacing="-2.5" fill="#f7fbf8">${line}</text>`,
    )
    .join('\n');

  const pillFontSize = url.length > 50 ? 17.5 : 19.5;
  const pillWidth = Math.min(595, Math.max(430, Math.round(url.length * (pillFontSize * 0.585) + 60)));

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720">
  <defs>
    <linearGradient id="bgGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0b1810"/>
      <stop offset="55%" stop-color="#11261a"/>
      <stop offset="100%" stop-color="#0c1b12"/>
    </linearGradient>

    <radialGradient id="rightGlow" cx="76%" cy="46%" r="36%">
      <stop offset="0%" stop-color="#2e8555" stop-opacity="0.34"/>
      <stop offset="65%" stop-color="#2e8555" stop-opacity="0.08"/>
      <stop offset="100%" stop-color="#2e8555" stop-opacity="0"/>
    </radialGradient>

    <radialGradient id="topLeftGlow" cx="12%" cy="15%" r="30%">
      <stop offset="0%" stop-color="#4fd18b" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#4fd18b" stop-opacity="0"/>
    </radialGradient>

    <pattern id="dotGrid" width="32" height="32" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.4" fill="#4fd18b" opacity="0.13"/>
    </pattern>

    <linearGradient id="barGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#2e8555"/>
      <stop offset="55%" stop-color="#4fd18b"/>
      <stop offset="100%" stop-color="#ffd166"/>
    </linearGradient>

    <filter id="goldGlow" x="-35%" y="-35%" width="170%" height="170%">
      <feGaussianBlur stdDeviation="7" result="blur"/>
      <feMerge>
        <feMergeNode in="blur"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>
  </defs>

  <!-- Background -->
  <rect width="1280" height="720" fill="url(#bgGrad)"/>
  <rect width="1280" height="720" fill="url(#dotGrid)"/>
  <rect width="1280" height="720" fill="url(#rightGlow)"/>
  <rect width="1280" height="720" fill="url(#topLeftGlow)"/>

  <!-- Subtle vertical divider glow between text & artwork -->
  <line x1="690" y1="88" x2="690" y2="612" stroke="#4fd18b" stroke-width="1.5" opacity="0.14"/>

  <!-- Top-left brand lockup -->
  <g transform="translate(76 68)">
    ${BRAND_LOGO}
    <text x="74" y="40" font-family="'Segoe UI', Inter, system-ui, -apple-system, sans-serif" font-weight="700" font-size="34" letter-spacing="-0.5" fill="#eaf3ed">learnalgorithms<tspan fill="#4fd18b">.dev</tspan></text>
  </g>

  <!-- Accent line above title -->
  <rect x="76" y="210" width="76" height="6" rx="3" fill="#ffd166"/>

  <!-- Chapter Title (no chapter numbers) -->
  ${titleMarkup}

  <!-- Chapter URL pill -->
  <g transform="translate(76 520)">
    <rect x="0" y="0" width="${pillWidth}" height="58" rx="14" fill="#142d1e" stroke="#2e8555" stroke-width="2"/>
    <circle cx="24" cy="29" r="5.5" fill="#ffd166"/>
    <text x="42" y="36" font-family="Consolas, 'JetBrains Mono', monospace" font-weight="600" font-size="${pillFontSize}" fill="#b5f0ce">${url}</text>
  </g>

  <!-- Representative Chapter Artwork -->
  ${artwork}

  <!-- Bottom brand accent strip -->
  <rect y="704" width="1280" height="16" fill="url(#barGrad)"/>
</svg>`;
}

function findBrowser() {
  const candidates = [
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

const browser = findBrowser();

for (const chapter of CHAPTERS) {
  const svgPath = path.join(OUT_DIR, `${chapter.slug}.svg`);
  const htmlPath = path.join(OUT_DIR, `${chapter.slug}.html`);
  const pngPath = path.join(OUT_DIR, `${chapter.slug}.png`);

  const svg = renderSvg(chapter);
  fs.writeFileSync(svgPath, svg, 'utf8');

  if (browser) {
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;padding:0;box-sizing:border-box;}html,body{width:1280px;height:720px;overflow:hidden;background:#0b1810;}</style></head><body>${svg}</body></html>`;
    fs.writeFileSync(htmlPath, html, 'utf8');
    const fileUrl = `file:///${htmlPath.replace(/\\/g, '/')}`;
    execFileSync(
      browser,
      [
        '--headless=new',
        '--disable-gpu',
        '--hide-scrollbars',
        '--force-device-scale-factor=1',
        '--window-size=1280,720',
        `--screenshot=${pngPath}`,
        fileUrl,
      ],
      {stdio: 'pipe'},
    );
    fs.unlinkSync(htmlPath);
    console.log(`Generated ${pngPath}`);
  } else {
    console.log(`Generated ${svgPath} (no headless browser found for PNG)`);
  }
}
