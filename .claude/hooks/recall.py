#!/usr/bin/env python3
# 단축 표현 '상기' (2026-12-14 사용자 '이 앱의 목적. 목표. 일하는방법 상기해보고 말해 ... 이렇게 쓰는거 조차 너무 많이 했다' → '이거 단축표현 만들어')
# 사용자가 '상기'(또는 '상기!' '상기해')만 보내면 Claude 앞에 할 일을 붙여요.
import json, re, sys
try:
    d = json.load(sys.stdin)
except Exception:
    sys.exit(0)
if not isinstance(d, dict):
    sys.exit(0)
p = str(d.get('prompt', '')).strip()
if re.fullmatch(r'상기(해|해\s?봐|해라|하고 말해)?[!.?\s]*', p):
    print('🧭 단축 표현 "상기" = "이 앱의 목적·목표·일하는 방법 상기해 보고 말해". 지금 바로: '
          '① docs/방향.md·정한것.md 기준으로 목적·목표·일하는 방법을 세 줄 안으로(길게 쓰지 말 것) '
          '② 이 대화의 바로 앞 내 일·말을 그 기준에 대 보고 어긴 것을 한 줄씩(없으면 없다고) '
          '③ 어긴 것을 고쳐 하던 일을 바로 이어서 함(묻지 말고, 사용자에게 일 시키지 말고).')
