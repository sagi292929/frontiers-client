export interface MarkerSymbol {
  file_id: number;
  label: string;
  url: string;
}

export const STANDARD_SYMBOL_FILE_ID = 1;

// Keep existing IDs stable; append a new ID when adding a symbol file.
export const symbolFileIds: Readonly<Record<string, number>> = {
  '250px-Standard-Location_icon.svg.png': STANDARD_SYMBOL_FILE_ID,
  '250px-aircraft-icon.svg.png': 2,
  '250px-Anti-aircraft-gun-icons.svg.png': 3,
  '250px-atom-visual_icon.svg.png': 4,
  '250px-Biohazard-Lorc-icons.svg.png': 5,
  '250px-Jeep_-_Delapouite_-_game-icons.svg.png': 6,
  '250px-Jeep_-_game-icons.svg.png': 7,
  '250px-Jeep_Pinhead_icon.svg.png': 8,
  '120px-Tracking_ship_icon_black.svg.png': 9,
  '250px-Missile-launcher_-_Delapouite_-_game-icons.svg.png': 10,
  '250px-Oil_well_icon.svg.png': 11,
  '330px-Guitar_icon.svg.png': 12,
};

const symbolFiles = import.meta.glob<string>(
  './Symbols/*.{png,jpg,jpeg,webp,gif,svg,avif}',
  { eager: true, query: '?url', import: 'default' },
);

const registeredIds = Object.values(symbolFileIds);
if (new Set(registeredIds).size !== registeredIds.length || registeredIds.some((id) => !Number.isInteger(id) || id < 1)) {
  throw new Error('Marker symbol file IDs must be unique positive integers.');
}
for (const filename of Object.keys(symbolFileIds)) {
  if (!Object.prototype.hasOwnProperty.call(symbolFiles, `./Symbols/${filename}`)) {
    throw new Error(`Registered marker symbol file is missing: ${filename}`);
  }
}

export const markerSymbols: MarkerSymbol[] = Object.entries(symbolFiles)
  .map(([path, url]) => {
    const filename = path.slice(path.lastIndexOf('/') + 1);
    const file_id = symbolFileIds[filename];
    if (file_id === undefined) {
      throw new Error(`Marker symbol file has no registered ID: ${filename}`);
    }
    const label = filename
      .replace(/\.(png|jpe?g|webp|gif|svg|avif)$/i, '')
      .replace(/\.svg$/i, '')
      .replace(/^\d+px-/, '')
      .replace(/[_-]+/g, ' ')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .join(' ');
    return { file_id, label, url };
  })
  .sort((a, b) => a.file_id - b.file_id);

const symbolsById = new Map(markerSymbols.map((symbol) => [symbol.file_id, symbol]));

export function getMarkerSymbol(fileId: number): MarkerSymbol {
  const symbol = symbolsById.get(fileId);
  if (!symbol) {
    throw new Error(`Unknown marker symbol file ID: ${fileId}`);
  }
  return symbol;
}
