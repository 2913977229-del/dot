from pathlib import Path
from hashlib import sha256
p=Path(__file__).resolve().parent
b=(p/'shell.html').read_bytes().replace(b'@@V6_THREE_JS@@',(p/'three.min.js').read_bytes()).replace(b'@@V6_SCENE_JS@@',(p/'scene.js').read_bytes())
(p/'Qiuzhen_v6_2_10.html').write_bytes(b)
print(sha256(b).hexdigest())
