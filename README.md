# Necklace Orbit Register

An independent symbolic symmetry workbench for six colored beads. Declare an ordered circular word using A, B and C, switch between rotation-only and rotation-plus-reflection equivalence, inspect every distinct arrangement, and see the exact canonical representative and stabilizer. No real identities, data, engineering, physical jewelry or operational use.

![Original six-bead circle](site/art/register.svg)

[Open the register](https://brajesh31-dev.github.io/necklace-orbit-register/) · [Model](docs/MODEL.md) · [Sources](docs/PROVENANCE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md)

## Explore circular words

Six native select fields independently choose the letter of each position. The input ring begins at top position1 and runs clockwise. A checkbox includes reversed order and all its rotations. The applied ring and canonical applied ring are displayed next to the draft input ring. The full orbit table shows every distinct equivalent word and its letter-labelled color strip, in lexicographic order. Apply accepts a distinct draft; Undo restores the prior applied word and reflection setting; Reset returns to AABABC with rotations only. History retains up to32 in-memory snapshots.

| Word | Reflections | Group size | Orbit size | Stabilizer |
|---|---|---:|---:|---:|
| AABABC | No | 6 | 6 | 1 |
| AABABC | Yes | 12 | 12 | 1 |
| ABABAB | Yes | 12 | 2 | 6 |
| ABCABC | No | 6 | 3 | 2 |
| AAAAAA | Yes | 12 | 1 | 12 |
| AABBCC | Yes | 12 | 12 | 1 |

The initial word produces six distinct rotations, so only the identity fixes it among rotation operations. Turning on reflections doubles this particular orbit. Alternating ABABAB yields only two arrangements, ABABAB and BABABA, even though twelve group operations are allowed. Six operations preserve the declared word. A solid color has one orbit element and every operation fixes it.

## Exact finite group action

A word is valid when it has exactly six letters from A,B,C, with boolean reflection setting. Generate its six cyclic rotations by taking successive suffix-plus-prefix strings. When reflection is allowed, reverse the original sequence and generate its rotations as well. These are all six cyclic group operations, or all twelve dihedral group operations respectively. Deduplicate results, then sort lexicographically A<B<C. The first word is a stable canonical representative independent of the chosen equivalent input. Orbit size is the distinct word count; stabilizer size equals group size divided by orbit size. This is the finite orbit-stabilizer identity, not a numerical approximation.

The independent oracle builds a closure starting from each word using explicit index permutations for right rotation and reflection around the first position. It does not use suffix concatenation, whole-string reversal or the production orbit routine for closure. It verifies exact orbit arrays and canonical representative for all 729 words in both modes; every member has same canonical representative. Across all 729 words there are 130 distinct rotation classes and 92 rotation-plus-reflection classes. These class totals independently arise from enumerated canonical words, not hardcoded output.

SVG uses six fixed hexagonal bead coordinates: (100,28),(162,64),(162,136),(100,172),(38,136),(38,64). The polygon connects them and every bead is rendered at the same fixed coordinate with a letter and index. The shape is a schematic circular sequence, not a dimensional model. Color is supplementary: text gives each exact word and each bead's letter.

```mermaid
flowchart TD
 A[Six declared bead letters] --> B[Generate six rotations]
 B --> C{Include reflection?}
 C -- Yes --> D[Add six reversed rotations]
 C -- No --> E[Deduplicate]
 D --> E
 E --> F[Sort and choose canonical word]
 F --> G[Orbit count and stabilizer]
 G --> H[Apply / undo / reset]
```

## Run and verify

Serve site directory over HTTP; runtime has no dependencies. Node24 npm test checks all1458 bounded states, independent generator closure, equivalence of every member, exact class totals, orbit-stabilizer identity, geometry, validation and transaction behavior. Hosted browser fixture verifies actual SVG letter/position arrays, canonical geometry after editing, native select and reflection checkbox keyboard/touch, draft isolation, all presets and apply/undo/reset, four viewport widths × two motion settings, strict whole-page overflow, local table scroll, custom404 and no errors. These are intended gates until actual hosted evidence.

## Sources and limits

MIT mathematics [Algebraic Combinatorics notes](https://math.mit.edu/~rstan/algcomb/algcomb.pdf), necklace orbit concept; independently written example, artwork, model and layout. NASA Create Your Own Challenge broad independent educational inspiration only, no affiliation or entry. No copied problems or art, identities, actual physical geometry, personal data, external runtime, persistence or audio.

[Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Support](SUPPORT.md) · [Notice](NOTICE.md). Public source availability does not grant a distribution license.

## Observed hosted verification (2026-12-29 UTC)
Exact source commit `cc737e0372138151295412026fa32bbc41632ac5` passed [GitHub Pages](https://github.com/brajesh31-dev/necklace-orbit-register/actions/runs/52561722907) with all three Node suites, full hosted Chromium fixture and deployment. [CodeQL](https://github.com/brajesh31-dev/necklace-orbit-register/actions/runs/52561722873) scanned four of four JavaScript files, two of two Actions files and one of one HTML file, with results uploaded. A second independent oracle encoded six-letter words in base three and enumerated explicit modular-index permutations, checking stabilizer by fixed input operations and the number of equivalence classes by Burnside averaging. Across 1,458 configurations, 13,122 operations, 11,208 orbit-member checks and 26,244 edits, all 70,988 assertions passed. Both canonical enumeration and Burnside yielded 130 rotation classes and 92 rotation/reflection classes.

Direct deployed browser observed all six fixed bead positions and real letter-labelled applied/canonical/draft SVG rings. Initial AABABC gave orbit6/stabilizer1/group6, native Space on mirror created draft orbit12 while applied remained6; Apply produced exactly twelve sorted distinct words and Undo restored rotations only. Keyboard End on bead1 produced CABABC draft with canonical ABABCC; Apply preserved the input ring and changed the canonical ring and first table word to ABABCC. Alternating, repeating triple, solid and paired presets gave respectively orbit/stabilizer/group 2/6/12, 3/2/6, 1/12/12, 12/1/12. Reset restored initial word, reflection off and history0. Artwork loaded; no application console errors or document overflow observed. Main only, zero open PRs/issues and zero open code-scanning, Dependabot, malware and secret-scanning alerts at inspection time. These are observed checkpoints rather than a guarantee of future security.
