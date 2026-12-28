export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const COLORS = {
  paper: '#fcf8f2',
  paperEdge: '#f4eadb',
  parchment: '#f5ecdf',
  card: '#fffdf9',
  ink: '#22201d',
  muted: '#51483e',
  softMuted: '#7c7063',
  line: '#e5d8c7',
  lineStrong: '#cfbda7',
  amber: '#bc651d',
  amberBright: '#e39a47',
  amberSoft: '#f6dfc0',
  amberDeep: '#8e4713',
  espresso: '#3d2c1e',
  espressoDark: '#261e18',
};

export const FONTS = {
  sans: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
  mono: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
};

export const SCENES = [
  { id: 'hook', num: '01', title: 'The Prompt', start: 0, duration: 270 },
  { id: 'tokens', num: '02', title: 'Tokenization', start: 270, duration: 300 },
  { id: 'embed', num: '03', title: 'Embeddings & RoPE', start: 570, duration: 330 },
  { id: 'attention', num: '04', title: 'Causal Attention', start: 900, duration: 540 },
  { id: 'ffn', num: '05', title: 'Residual & FFN', start: 1440, duration: 330 },
  { id: 'softmax', num: '06', title: 'Unembed & Softmax', start: 1770, duration: 450 },
  { id: 'loop', num: '07', title: 'Decode & Loop', start: 2220, duration: 480 },
] as const;

export const TOTAL_FRAMES = SCENES.reduce((sum, s) => sum + s.duration, 0);
