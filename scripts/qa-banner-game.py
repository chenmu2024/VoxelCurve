#!/usr/bin/env python3
"""One-time official Java 1.21.1 item parser test. Not executed without explicit EULA authorization."""
import argparse, hashlib, json, os, pathlib, queue, re, subprocess, tempfile, threading, time, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[1]
MANIFEST = "https://piston-meta.mojang.com/mc/game/version_manifest_v2.json"
def fetch(url, allowed):
    from urllib.parse import urlparse
    if urlparse(url).scheme != "https" or urlparse(url).hostname not in allowed:
        raise RuntimeError("Unexpected download host")
    with urllib.request.urlopen(url, timeout=90) as r:
        if urlparse(r.geturl()).scheme != "https" or urlparse(r.geturl()).hostname not in allowed:
            raise RuntimeError("Unexpected redirect host")
        return r.read()
def verify(data, record):
    if hashlib.sha1(data).hexdigest() != record["sha1"]:
        raise RuntimeError("Official metadata SHA-1 mismatch")
    if "size" in record and len(data) != record["size"]:
        raise RuntimeError("Official metadata size mismatch")
def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--accept-eula", action="store_true", help="Only supply after the user has explicitly accepted the Minecraft EULA for this test.")
    parser.add_argument("--version",choices=["1.21.1","1.21.2","1.21.11"],default="1.21.1")
    parser.add_argument("--output", type=pathlib.Path, default=ROOT/"qa-seo/banner-game.json")
    args=parser.parse_args()
    if not args.accept_eula:
        parser.error("Read https://www.minecraft.net/en-us/eula and obtain explicit authorization first. No download or server start performed.")
    cases=json.loads(subprocess.check_output(["node","--experimental-strip-types",str(ROOT/"scripts/qa-banner-game-cases.mjs")],text=True))
    assert len(cases)==1440
    with tempfile.TemporaryDirectory(prefix="vc-banner-qa-") as tmp:
        d=pathlib.Path(tmp)
        manifest=json.loads(fetch(MANIFEST,{"piston-meta.mojang.com"}))
        record=next(v for v in manifest["versions"] if v["id"]==args.version)
        meta=fetch(record["url"],{"piston-meta.mojang.com","launchermeta.mojang.com"})
        verify(meta,record); info=json.loads(meta)
        jar=info["downloads"]["server"]
        data=fetch(jar["url"],{"piston-data.mojang.com","launcher.mojang.com"})
        verify(data,jar); (d/"server.jar").write_bytes(data)
        del data
        (d/"eula.txt").write_text("eula=true\n",encoding="utf-8")
        (d/"server.properties").write_text("server-ip=127.0.0.1\nserver-port=25565\nonline-mode=true\nenable-rcon=false\nenable-query=false\nlevel-name=world\nlevel-type=minecraft:flat\ngenerator-settings={\"layers\":[{\"block\":\"minecraft:bedrock\",\"height\":1},{\"block\":\"minecraft:dirt\",\"height\":2},{\"block\":\"minecraft:grass_block\",\"height\":1}],\"biome\":\"minecraft:plains\",\"lakes\":false,\"features\":false,\"structure_overrides\":[]}\ngenerate-structures=false\nview-distance=2\nsimulation-distance=3\nmax-players=1\nmotd=Temporary local VoxelCurve QA\n",encoding="utf-8")
        pack=d/"world/datapacks/vcqa"; fn=pack/"data/vcqa/function"; fn.mkdir(parents=True)
        pack_meta={"pack_format":48 if args.version=="1.21.1" else 57,"description":"Temporary VoxelCurve QA"}
        if args.version=="1.21.11": pack_meta={"min_format":[94,1],"max_format":[94,1],"description":"Temporary VoxelCurve QA"}
        (pack/"pack.mcmeta").write_text(json.dumps({"pack":pack_meta}))
        lines=["scoreboard players set #pass vcqa 0","scoreboard players set #negative vcqa 0"]
        for c in cases:
            # Clear previous result, test real item parser, then separately test expected components.
            lines += ["item replace block 0 100 0 container.0 with minecraft:air",
                      f"execute store success score #write vcqa run item replace block 0 100 0 container.0 with {c['item']} 1",
                      f"execute if score #write vcqa matches 1 if items block 0 100 0 container.0 {c['expected']} run scoreboard players add #pass vcqa 1",
                      f"execute unless score #write vcqa matches 1 run say VCQA_WRITE_FAIL_{c['id']}",
                      f"execute if score #write vcqa matches 1 unless items block 0 100 0 container.0 {c['expected']} run say VCQA_MATCH_FAIL_{c['id']}"]
        # Negative control ensures predicate doesn't just accept any object.
        lines += ["item replace block 0 100 0 container.0 with minecraft:shield[minecraft:base_color=\"red\",minecraft:banner_patterns=[{pattern:\"minecraft:stripe_left\",color:\"white\"}]] 1",
                  "execute if items block 0 100 0 container.0 minecraft:shield[minecraft:base_color=\"red\",minecraft:banner_patterns=[{pattern:\"minecraft:stripe_left\",color:\"white\"}]] run scoreboard players add #negative vcqa 1",
                  "execute unless items block 0 100 0 container.0 minecraft:diamond run scoreboard players add #negative vcqa 1",
                  "execute unless items block 0 100 0 container.0 minecraft:shield[minecraft:base_color=\"blue\"] run scoreboard players add #negative vcqa 1",
                  "execute unless items block 0 100 0 container.0 minecraft:shield[minecraft:banner_patterns=[{pattern:\"minecraft:stripe_left\",color:\"black\"}]] run scoreboard players add #negative vcqa 1",
                  "say VCQA_FINISHED"]
        (fn/"run.mcfunction").write_text("\n".join(lines)+"\n",encoding="utf-8")
        p=subprocess.Popen(["java","-Xms512M","-Xmx2G","-jar","server.jar","nogui"],cwd=d,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.STDOUT,text=True,bufsize=1)
        q=queue.Queue(); logs=[]
        def reader():
            for line in p.stdout:
                logs.append(line.rstrip()); q.put(line)
        threading.Thread(target=reader,daemon=True).start()
        def send(cmd):
            if p.poll() is not None: raise RuntimeError("Server stopped")
            p.stdin.write(cmd+"\n");p.stdin.flush()
        def until(pattern,timeout):
            deadline=time.monotonic()+timeout
            while time.monotonic()<deadline:
                if p.poll() is not None and q.empty(): raise RuntimeError("Server stopped")
                try: line=q.get(timeout=min(1,max(.01,deadline-time.monotonic())))
                except queue.Empty: continue
                if re.search(pattern,line): return line
            raise TimeoutError(pattern)
        passed=None; negative=None; failure=None
        try:
            until(r'Done \([0-9.]+s\)!',240)
            send("scoreboard objectives add vcqa dummy")
            send("execute in minecraft:overworld run forceload add 0 0")
            # Force-loaded chunk can take a moment to load; verify real chest before running function.
            deadline=time.monotonic()+40
            while time.monotonic()<deadline:
                send("execute in minecraft:overworld run setblock 0 100 0 minecraft:chest")
                send("execute in minecraft:overworld if block 0 100 0 minecraft:chest run say VCQA_CHEST_READY")
                try: until("VCQA_CHEST_READY",3); break
                except TimeoutError: pass
            else: raise RuntimeError("Chest not ready")
            send("execute in minecraft:overworld run function vcqa:run")
            until(r"\[Server\] VCQA_FINISHED",120)
            # Function command feedback is suppressed. Query real scores from the
            # external console and require a game-evaluated exact-count sentinel.
            send("scoreboard players get #pass vcqa")
            send("scoreboard players get #negative vcqa")
            send("execute store result storage vcqa:results passed int 1 run scoreboard players get #pass vcqa")
            send("execute store result storage vcqa:results controls int 1 run scoreboard players get #negative vcqa")
            send("data get storage vcqa:results")
            send(f"execute if score #pass vcqa matches {len(cases)} if score #negative vcqa matches 4 run say VCQA_COUNTS_OK")
            send("say VCQA_CONSOLE_DONE")
            until(r"\[Server\] VCQA_CONSOLE_DONE",30)
            joined="\n".join(logs)
            m=re.findall(r'\bpassed:\s*(\d+)',joined); n=re.findall(r'\bcontrols:\s*(\d+)',joined)
            passed=int(m[-1]) if m else None; negative=int(n[-1]) if n else None
            if passed!=len(cases) or negative!=4 or not re.search(r'\[Server\] VCQA_COUNTS_OK',joined) or re.search(r'VCQA_(WRITE|MATCH)_FAIL_',joined):
                raise RuntimeError("Game verification did not pass every case and negative control")
        except Exception as e:
            failure=str(e)
        finally:
            try: send("stop");p.wait(timeout=30)
            except Exception: p.kill();p.wait()
            report={"version":args.version,"server_sha1":jar["sha1"],"scope":"Actual vanilla server item replace and item predicates; not player /give delivery, client texture, Bedrock or file import","case_count":len(cases),"passed":passed,"negative_control":negative,"status":"PASS" if failure is None else "FAIL","failure":failure,"diagnostic_lines":[s for s in logs if re.search(r'VCQA_|#pass|#negative|passed:|controls:|ERROR|Failed to load|data get storage',s)][-100:], "server_log_tail":logs[-60:]}
            args.output.parent.mkdir(parents=True,exist_ok=True);args.output.write_text(json.dumps(report,indent=2)+"\n")
            print(json.dumps(report))
        if failure is not None: raise SystemExit(1)
if __name__=="__main__": main()
