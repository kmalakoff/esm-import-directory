import assert from 'assert';
import importDirectory from 'esm-import-directory';
import path from 'path';
import url from 'url';

const __dirname = path.dirname(typeof __filename !== 'undefined' ? __filename : url.fileURLToPath(import.meta.url));
const JS_ESM_DIR = path.join(__dirname, '..', 'data', 'js-esm');
const CJS_EXT_DIR = path.join(__dirname, '..', 'data', 'cjs-ext');
const isModule = typeof __filename === 'undefined';

describe('extensions option', () => {
  if (isModule) {
    it('extensions: [".js"] loads the default export of an ESM .js file', async () => {
      const results = await importDirectory(JS_ESM_DIR, { extensions: ['.js'] });
      assert.deepEqual(results, [{ name: 'js-esm' }]);
    });

    it('extensions: [".js"], default: false returns the namespace', async () => {
      const results = (await importDirectory(JS_ESM_DIR, { extensions: ['.js'], default: false })) as { default: unknown }[];
      assert.equal(results.length, 1);
      assert.deepEqual(results[0].default, { name: 'js-esm' });
    });

    it('defaults still load only .mjs', async () => {
      const results = await importDirectory(JS_ESM_DIR);
      assert.deepEqual(results, []);
    });
  } else {
    it('a passed extensions list is honoured by the CJS entry', (done) => {
      importDirectory(CJS_EXT_DIR, { extensions: ['.js'] }, (err, defaults) => {
        if (err) return done(err);
        assert.deepEqual(defaults, []);
        importDirectory(CJS_EXT_DIR, { extensions: ['.cjs'] }, (err, results) => {
          if (err) return done(err);
          assert.deepEqual(results, [{ name: 'cjs-ext' }]);
          done();
        });
      });
    });
  }
});
