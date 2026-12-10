import { defineConfig } from 'vite';

export default defineConfig({
  optimizeDeps: {
    exclude: ['react-leaflet-draw'],
    include: ['react', 'react-dom', 'leaflet', 'react-leaflet', '@react-leaflet/core', 'prop-types', 'fast-deep-equal'],
  },
  plugins: [{
    name: 'fix-react-leaflet-draw-import',
    enforce: 'pre',
    transform(code, id) {
      if (!id.replace(/\\/g, '/').includes('/react-leaflet-draw/dist/esm/EditControl.js')) {
        return;
      }

      const source = "import Draw from 'leaflet-draw';";
      if (!code.includes(source)) {
        throw new Error('Unable to fix react-leaflet-draw: expected import not found.');
      }
      return code.replace(source, "import 'leaflet-draw';");
    },
  }],
});
