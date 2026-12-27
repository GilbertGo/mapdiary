#!/usr/bin/env python3
# 사용자 말에 '경고'가 있으면 Claude 앞에 '규칙으로 적어라' 알림을 붙여요 (2026-11-15 사용자 '경고한다')
import json, sys
try:
    d = json.load(sys.stdin)
except Exception:
    sys.exit(0)
p = str(d.get('prompt', ''))
if '경고' in p:
    print('🚨 사용자 경고가 들어왔어요. CLAUDE.md 지침의 "경고"대로: ① 무엇을 잘못했는지 한 줄로 인정 ② 다시 하지 않도록 CLAUDE.md 지침, docs/방향.md, docs/점검.md 중 맞는 한 곳에 적기(비슷한 줄이 있으면 그 줄을 고침, 지난 이야기는 쌓지 않음) ③ 적은 글을 그대로 보여 드리기. 변명하지 말 것.')
