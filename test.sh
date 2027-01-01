set -e
sed 's/r.render(scene,cam);/void 0;/' main.js >mock.js
node_modules/.bin/esbuild mock.js --bundle --minify --outfile=mockout.js
(cat index mockout.js; echo '</script>') >test.html
python navigation.py && python qa.py && python campaign.py
python ads_test.py
