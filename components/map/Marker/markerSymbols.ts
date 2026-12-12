export interface MarkerSymbol {
  id: string;
  label: string;
  url: string;
}

const symbolFiles = import.meta.glob<string>(
  './Symbols/*.{png,jpg,jpeg,webp,gif,svg,avif}',
  { eager: true, query: '?url', import: 'default' },
);

export const markerSymbols: MarkerSymbol[] = Object.entries(symbolFiles)
  .map(([path, url]) => {
    const id = path.slice(path.lastIndexOf('/') + 1);
    const label = id
      .replace(/\.(png|jpe?g|webp|gif|svg|avif)$/i, '')
      .replace(/\.svg$/i, '')
      .replace(/^\d+px-/, '')
      .replace(/[_-]+/g, ' ')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .join(' ');
    return { id, label, url };
  })
  .sort((a, b) => {
    const aIsLocation = /^location\b/i.test(a.label);
    const bIsLocation = /^location\b/i.test(b.label);
    return Number(bIsLocation) - Number(aIsLocation) || a.label.localeCompare(b.label);
  });
