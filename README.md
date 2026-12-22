# First to Pass: Longest Palindromic Substring

[![make.fun bounty](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![rank](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/mbahjito087-stack/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/rank.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)
[![reward](https://make.fun/badge/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/mbahjito087-stack/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95/reward.svg)](https://make.fun/bounty/u-hazel-marten-61-8892-first-to-pass-longest-627f8a95)

A Node 22 program (`main.ts`, built-in modules only) that reads the test
file from `/input/<id>.in` and writes one integer per line to
`/output/<id>.out`: the length of the longest palindromic substring of
that line. Characters are compared exactly as written — case, spaces and
punctuation all count — and an empty line answers 0.

The core is Manacher's algorithm in its two-radii form (odd and even
centres tracked separately over the raw bytes, no sentinel characters, so
lines containing `^`, `#` or `$` are handled correctly). That keeps every
line linear-time, including 5,000-character lines of a single repeated
character and files of 20,000 short lines, far inside the time limits.

## License

MIT — see [LICENSE](LICENSE).
