#!/usr/bin/env python3
# 점검 없이 배포 막기 (2026-12-07 사용자 '그럼 네가 알아서 하면 안 되냐? 내가 꼭 시켜야 돼?'):
# PR 합치기(gh api …/pulls/N/merge) 전에, 따로 띄운 점검자(이 작업을 안 본 AI)가 점검한 결과 파일 docs/점검결과/PR-N.md 가
# 저장소에 있어야 해요. 파일엔 '점검자가 찾은 것'과 '고친 것'을 적어요. 고장 급한 되돌리기만 명령에 [점검예외].
import json, re, sys, os
d = json.load(sys.stdin)
cmd = (d.get('tool_input') or {}).get('command', '')
m = re.search(r'pulls/(\d+)/merge', cmd)
if not m or '[점검예외]' in cmd:
    sys.exit(0)
root = os.environ.get('CLAUDE_PROJECT_DIR') or os.getcwd()
f = os.path.join(root, 'docs', '점검결과', f'PR-{m.group(1)}.md')
t = open(f, encoding='utf-8').read() if os.path.exists(f) else ''
if '점검자가 찾은 것' in t and '고친 것' in t:
    sys.exit(0)
print(json.dumps({'decision': 'block', 'reason': f"합치기 전에 따로 띄운 점검자(이 작업을 안 본 AI)로 받는 사람 화면까지 점검하고, 결과를 docs/점검결과/PR-{m.group(1)}.md 에 '점검자가 찾은 것'·'고친 것'으로 적어 올리세요(사용자 '내가 꼭 시켜야 돼?')."}, ensure_ascii=False))
sys.exit(0)
