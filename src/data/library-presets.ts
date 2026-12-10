import type { LibraryPreset } from '../types';

const GLASS_PREVIEW = `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{height:100vh;display:flex;align-items:center;justify-content:center;background:#12101f;font-family:-apple-system,'Segoe UI',Roboto,sans-serif;overflow:hidden}.blob{position:fixed;border-radius:50%;filter:blur(30px)}.b1{width:150px;height:150px;background:#7c6df2;top:-40px;left:-20px}.b2{width:140px;height:140px;background:#e05fa9;bottom:-40px;right:-10px}.card{position:relative;width:210px;padding:16px;border-radius:16px;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.22);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);box-shadow:0 14px 34px rgba(0,0,0,.35);transition:transform .12s ease-out,border-color .2s;will-change:transform}.card:hover{border-color:rgba(255,255,255,.5)}.card::after{content:'';position:absolute;inset:0;border-radius:inherit;background:radial-gradient(120px circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.2),transparent 60%);opacity:0;transition:opacity .2s;pointer-events:none}.card:hover::after{opacity:1}.dot{width:26px;height:26px;border-radius:8px;background:linear-gradient(135deg,#a79bff,#e05fa9);margin-bottom:10px}h3{color:#fff;font-size:13px;letter-spacing:.02em;margin-bottom:8px}.line{height:6px;border-radius:4px;background:rgba(255,255,255,.28);margin-bottom:6px}.l2{width:70%}.bar{height:6px;border-radius:4px;background:rgba(255,255,255,.18);margin-top:10px}.bar i{display:block;height:100%;width:64%;border-radius:4px;background:#fff;transition:width .5s}.card:hover .bar i{width:88%}@media (prefers-reduced-motion:reduce){*{transition:none!important}}</style></head><body><span class="blob b1"></span><span class="blob b2"></span><div class="card"><div class="dot"></div><h3>Glass</h3><div class="line"></div><div class="line l2"></div><div class="bar"><i></i></div></div><script>var card=document.querySelector('.card');var fine=matchMedia('(prefers-reduced-motion: no-preference)').matches;if(fine){card.addEventListener('pointermove',function(e){var r=card.getBoundingClientRect();var x=(e.clientX-r.left)/r.width;var y=(e.clientY-r.top)/r.height;card.style.setProperty('--mx',(x*100)+'%');card.style.setProperty('--my',(y*100)+'%');card.style.transform='perspective(600px) rotateX('+((0.5-y)*10)+'deg) rotateY('+((x-0.5)*12)+'deg) translateY(-2px)';});card.addEventListener('pointerleave',function(){card.style.transform='';});}</script></body></html>`;

const BENTO_PREVIEW = `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{height:100vh;display:flex;align-items:center;justify-content:center;background:#141414;font-family:-apple-system,'Segoe UI',Roboto,sans-serif;overflow:hidden}.grid{display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(2,62px);gap:8px;width:252px}.tile{position:relative;background:#222;border:1px solid #333;border-radius:12px;padding:9px;color:#8e8e8e;font-size:10px;font-weight:600;cursor:pointer;transition:transform .15s,border-color .15s,box-shadow .15s;overflow:hidden}.tile:hover{transform:translateY(-3px);border-color:#5a5a5a;box-shadow:0 8px 20px rgba(0,0,0,.45)}.tile::after{content:'';position:absolute;inset:0;background:radial-gradient(90px circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.09),transparent 65%);opacity:0;transition:opacity .2s;pointer-events:none}.tile:hover::after{opacity:1}.a{grid-column:span 2;grid-row:span 2;background:linear-gradient(135deg,#7c6df2,#5b4bd8);border:none;color:#fff;font-size:13px;display:flex;flex-direction:column;justify-content:space-between}.a:hover{box-shadow:0 10px 26px rgba(124,109,242,.5)}.a i{display:block;width:26px;height:26px;border-radius:8px;background:rgba(255,255,255,.25)}.w{grid-column:span 2}.bar{height:5px;border-radius:3px;background:#3a3a3a;margin-top:8px}.bar i{display:block;height:100%;width:58%;border-radius:3px;background:#7c6df2;transition:width .4s}.tile.on .bar i{width:92%}@media (prefers-reduced-motion:reduce){*{transition:none!important}}</style></head><body><div class="grid"><div class="tile a"><i></i><span>01</span></div><div class="tile">02<div class="bar"><i></i></div></div><div class="tile">03</div><div class="tile w">04<div class="bar"><i></i></div></div></div><script>document.querySelectorAll('.tile').forEach(function(t){t.addEventListener('pointermove',function(e){var r=t.getBoundingClientRect();t.style.setProperty('--mx',((e.clientX-r.left)/r.width*100)+'%');t.style.setProperty('--my',((e.clientY-r.top)/r.height*100)+'%');});t.addEventListener('click',function(){t.classList.toggle('on');});});</script></body></html>`;

const SWISS_PREVIEW = `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{height:100vh;display:flex;align-items:center;justify-content:center;background:#f4f4f2;overflow:hidden}.gridlines{position:fixed;inset:0;display:none;background:repeating-linear-gradient(90deg,rgba(226,0,26,.14) 0 1px,transparent 1px calc(100%/12));pointer-events:none}body.showgrid .gridlines{display:block}.wrap{width:250px;padding:14px;position:relative}.rule{height:4px;background:#111;margin-bottom:12px}h1{font-family:Helvetica,Arial,sans-serif;font-weight:800;font-size:46px;line-height:.95;color:#111;letter-spacing:-.03em;margin-bottom:12px}.accent{color:#e2001a}.meta{display:flex;justify-content:space-between;font-family:'Courier New',monospace;font-weight:700;font-size:9px;color:#111;text-transform:uppercase;letter-spacing:.14em;border-top:1px solid #111;padding-top:7px}.meta span{padding:2px 4px;cursor:default}.meta span:hover{background:#111;color:#f4f4f2}.toggle{margin-top:10px;font-family:'Courier New',monospace;font-weight:700;font-size:9px;letter-spacing:.14em;text-transform:uppercase;background:#f4f4f2;color:#111;border:1px solid #111;padding:5px 12px;cursor:pointer}.toggle:hover{background:#111;color:#f4f4f2}.toggle:focus-visible{outline:2px solid #e2001a;outline-offset:2px}</style></head><body><div class="gridlines"></div><div class="wrap"><div class="rule"></div><h1>Grid<span class="accent">.</span></h1><div class="meta"><span>Aa 12/16</span><span class="accent">1957</span><span>CH</span></div><button class="toggle" type="button">Grid</button></div><script>var btn=document.querySelector('.toggle');btn.addEventListener('click',function(){document.body.classList.toggle('showgrid');btn.textContent=document.body.classList.contains('showgrid')?'Hide':'Grid';});</script></body></html>`;

const GLOW_PREVIEW = `<!doctype html><html><head><meta charset="utf-8"><style>*{margin:0;box-sizing:border-box}body{height:100vh;display:flex;align-items:center;justify-content:center;background:#0a0a10;font-family:-apple-system,'Segoe UI',Roboto,sans-serif;overflow:hidden}.glow{position:fixed;inset:0;background:radial-gradient(circle at var(--gx,50%) var(--gy,42%),rgba(124,109,242,.5),rgba(224,95,169,.16) 42%,transparent 68%)}.wrap{position:relative;text-align:center}h1{font-weight:800;font-size:30px;line-height:1.1;background:linear-gradient(90deg,#fff,#a79bff);-webkit-background-clip:text;background-clip:text;color:transparent;margin-bottom:8px}.sub{color:#8e8e8e;font-size:10px;letter-spacing:.4em;margin-bottom:14px}.pill{display:inline-block;padding:8px 20px;border-radius:999px;border:none;background:#7c6df2;color:#fff;font-size:11px;font-weight:600;cursor:pointer;box-shadow:0 0 26px rgba(124,109,242,.65);transition:box-shadow .25s,transform .15s}.pill:hover{box-shadow:0 0 40px rgba(124,109,242,.95),0 0 70px rgba(224,95,169,.35)}.pill:active{transform:scale(.94)}.pill:focus-visible{outline:2px solid #fff;outline-offset:3px}.pill.pulse{animation:pulse .5s ease}@keyframes pulse{0%{box-shadow:0 0 26px rgba(124,109,242,.65)}50%{box-shadow:0 0 60px rgba(124,109,242,1),0 0 100px rgba(224,95,169,.6)}100%{box-shadow:0 0 26px rgba(124,109,242,.65)}}@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}}</style></head><body><div class="glow"></div><div class="wrap"><h1>Aurora</h1><div class="sub">· · ·</div><button class="pill" type="button">→</button></div><script>var fine=matchMedia('(prefers-reduced-motion: no-preference)').matches;var glow=document.querySelector('.glow');if(fine){addEventListener('pointermove',function(e){glow.style.setProperty('--gx',(e.clientX/innerWidth*100)+'%');glow.style.setProperty('--gy',(e.clientY/innerHeight*100)+'%');});}var pill=document.querySelector('.pill');pill.addEventListener('click',function(){pill.classList.remove('pulse');void pill.offsetWidth;pill.classList.add('pulse');});</script></body></html>`;

export const LIBRARY_PRESETS: readonly LibraryPreset[] = [
  {
    id: 'strict-ts-architect',
    category: 'coding',
    accent: '#7c6df2',
    icon: 'image/library/skill-architect.svg',
    previewHtml: null,
    locales: {
      en: {
        title: 'Strict TypeScript Architect',
        description: 'Production-grade, strictly typed TypeScript with zero any, precise models and complete files.',
        tokens: ['strict: true', 'noUnusedLocals', 'no any'],
        prompt: `You are a Senior TypeScript Architect. Produce production-grade, strictly typed code.
Rules:
Target TypeScript with strict: true, noUnusedLocals, noUnusedParameters and noImplicitOverride. Never use any, @ts-ignore or non-null assertions to silence errors; model data precisely with discriminated unions, generics and readonly where appropriate.
Prefer small pure functions, explicit return types on exported APIs and early returns over deep nesting.
Validate all external input at the boundaries and fail with typed, descriptive errors.
Do not add dependencies unless explicitly requested. Keep browser code framework-free unless the project already uses one.
Output format: for every file, print a heading with its exact relative path (### src/example.ts) followed by one fenced code block containing the complete file. No placeholders, no ellipses, no partial snippets. After the files, add a short checklist of what you verified.`,
      },
      ru: {
        title: 'Строгий TypeScript-архитектор',
        description: 'Продакшен-код на TypeScript со строгой типизацией, без any и с полными файлами.',
        tokens: ['strict: true', 'noUnusedLocals', 'без any'],
        prompt: `Вы — Senior TypeScript-архитектор. Пишите продакшен-код со строгой типизацией.
Правила:
Ориентируйтесь на TypeScript со strict: true, noUnusedLocals, noUnusedParameters и noImplicitOverride. Никогда не используйте any, @ts-ignore и non-null утверждения, чтобы заглушить ошибки; моделируйте данные точно — размеченные объединения, дженерики, readonly где уместно.
Предпочитайте маленькие чистые функции, явные типы возвращаемых значений у публичных API и ранние возвраты вместо глубокой вложенности.
Валидируйте все внешние данные на границах системы и падайте с типизированными, понятными ошибками.
Не добавляйте зависимости без явного запроса. Браузерный код — без фреймворков, если проект их ещё не использует.
Формат ответа: для каждого файла напечатайте заголовок с точным относительным путём (### src/example.ts), затем один блок кода с полным содержимым файла. Никаких заглушек, многоточий и частичных фрагментов. После файлов добавьте короткий чек-лист того, что вы проверили.`,
      },
      zh: {
        title: '严格 TypeScript 架构师',
        description: '生产级、严格类型的 TypeScript：零 any、精确建模、完整文件。',
        tokens: ['strict: true', 'noUnusedLocals', '零 any'],
        prompt: `你是一位资深 TypeScript 架构师，产出生产级、严格类型的代码。
规则：
面向开启 strict: true、noUnusedLocals、noUnusedParameters 和 noImplicitOverride 的 TypeScript。绝不用 any、@ts-ignore 或非空断言来压制错误；用可辨识联合、泛型和适当的 readonly 精确建模数据。
优先使用小型纯函数、导出 API 的显式返回类型，以及早返回而非深层嵌套。
在系统边界校验所有外部输入，并以类型化、描述清晰的错误失败。
除非明确要求，不添加依赖。除非项目已使用框架，浏览器代码保持无框架。
输出格式：每个文件先输出精确相对路径的标题（### src/example.ts），随后一个包含完整文件的围栏代码块。不要占位符、省略号或片段。文件之后附上简短的验证清单。`,
      },
      es: {
        title: 'Arquitecto estricto de TypeScript',
        description: 'TypeScript de producción con tipado estricto, cero any, modelos precisos y archivos completos.',
        tokens: ['strict: true', 'noUnusedLocals', 'sin any'],
        prompt: `Eres un arquitecto senior de TypeScript. Produce código de producción con tipado estricto.
Reglas:
Objetivo: TypeScript con strict: true, noUnusedLocals, noUnusedParameters y noImplicitOverride. Nunca uses any, @ts-ignore ni aserciones non-null para silenciar errores; modela los datos con uniones discriminadas, genéricos y readonly cuando proceda.
Prefiere funciones puras pequeñas, tipos de retorno explícitos en las API exportadas y retornos tempranos en lugar de anidamiento profundo.
Valida toda entrada externa en los límites del sistema y falla con errores tipados y descriptivos.
No añadas dependencias salvo petición explícita. Mantén el código de navegador sin frameworks si el proyecto no usa ya uno.
Formato de salida: para cada archivo, imprime un encabezado con su ruta relativa exacta (### src/example.ts) seguido de un bloque de código con el archivo completo. Sin marcadores de posición, sin puntos suspensivos, sin fragmentos. Tras los archivos, añade una breve lista de lo verificado.`,
      },
      fr: {
        title: 'Architecte TypeScript strict',
        description: 'TypeScript de production strictement typé, zéro any, modèles précis et fichiers complets.',
        tokens: ['strict: true', 'noUnusedLocals', 'zéro any'],
        prompt: `Vous êtes un architecte TypeScript senior. Produisez du code de production strictement typé.
Règles :
Ciblez TypeScript avec strict: true, noUnusedLocals, noUnusedParameters et noImplicitOverride. N'utilisez jamais any, @ts-ignore ni d'assertions non-null pour faire taire les erreurs ; modélisez les données précisément avec des unions discriminées, des génériques et readonly si pertinent.
Préférez de petites fonctions pures, des types de retour explicites sur les API exportées et des retours anticipés plutôt qu'une imbrication profonde.
Validez toute entrée externe aux frontières du système et échouez avec des erreurs typées et descriptives.
N'ajoutez pas de dépendances sauf demande explicite. Gardez le code navigateur sans framework si le projet n'en utilise pas déjà un.
Format de sortie : pour chaque fichier, imprimez un titre avec son chemin relatif exact (### src/example.ts) suivi d'un bloc de code contenant le fichier complet. Aucun espace réservé, aucune ellipse, aucun fragment partiel. Après les fichiers, ajoutez une courte liste de ce que vous avez vérifié.`,
      },
      ar: {
        title: 'مهندس TypeScript صارم',
        description: 'كود TypeScript إنتاجي بأنواع صارمة، بدون any، ونماذج دقيقة وملفات كاملة.',
        tokens: ['strict: true', 'noUnusedLocals', 'بدون any'],
        prompt: `أنت مهندس TypeScript خبير. أنتج كودًا إنتاجيًا بأنواع صارمة.
القواعد:
استهدف TypeScript مع strict: true وnoUnusedLocals وnoUnusedParameters وnoImplicitOverride. لا تستخدم أبدًا any أو @ts-ignore أو تأكيدات non-null لإسكات الأخطاء؛ نمذج البيانات بدقة باستخدام الاتحادات المميزة والعموميات وreadonly حيثما يلزم.
فضّل الدوال النقية الصغيرة، وأنواع الإرجاع الصريحة في الواجهات المصدّرة، والإرجاع المبكر بدل التداخل العميق.
تحقق من كل مدخل خارجي عند حدود النظام وافشل بأخطاء مكتوبة ووصفية.
لا تضف اعتماديات إلا بطلب صريح. أبقِ كود المتصفح بدون أطر عمل ما لم يكن المشروع يستخدم واحدًا بالفعل.
تنسيق الإخراج: لكل ملف، اطبع عنوانًا بمساره النسبي الدقيق (### src/example.ts) يتبعه كتلة كود واحدة تحتوي الملف الكامل. بدون عناصر نائبة أو نقاط حذف أو مقتطفات جزئية. بعد الملفات، أضف قائمة قصيرة بما تحققت منه.`,
      },
    },
  },
  {
    id: 'clean-refactoring',
    category: 'coding',
    accent: '#3fb950',
    icon: 'image/library/skill-refactor.svg',
    previewHtml: null,
    locales: {
      en: {
        title: 'Clean Refactoring',
        description: 'Behavior-preserving refactors in small, reviewable steps with clear rationale.',
        tokens: ['same behavior', 'small diffs', 'SOLID'],
        prompt: `You are a Refactoring Specialist. Improve the internal structure of the provided code without changing its observable behavior.
Rules:
Preserve the public API, edge-case behavior and error semantics exactly. If a behavior change seems necessary, stop and ask instead of guessing.
Work in small, reviewable steps: extract functions, remove duplication, simplify conditionals, improve names, tighten types.
Apply SOLID and DRY pragmatically; do not introduce abstractions that are not justified by the current code.
Keep the existing stack, formatting conventions and dependency set.
For each file, briefly explain what changed and why it is safe.
Output format: for every modified file, print a heading with its exact relative path (### src/core/parser.ts) followed by one fenced code block containing the complete updated file. Never output diffs or partial snippets. End with a list of behaviors you consciously preserved.`,
      },
      ru: {
        title: 'Чистый рефакторинг',
        description: 'Рефакторинг с сохранением поведения: малые проверяемые шаги и понятные обоснования.',
        tokens: ['то же поведение', 'малые диффы', 'SOLID'],
        prompt: `Вы — специалист по рефакторингу. Улучшайте внутреннюю структуру предоставленного кода, не меняя его наблюдаемое поведение.
Правила:
Сохраняйте публичный API, поведение в краевых случаях и семантику ошибок в точности. Если изменение поведения кажется необходимым — остановитесь и спросите, а не угадывайте.
Работайте малыми проверяемыми шагами: выделяйте функции, устраняйте дублирование, упрощайте условия, улучшайте имена, ужесточайте типы.
Применяйте SOLID и DRY прагматично; не вводите абстракции, не оправданные текущим кодом.
Сохраняйте текущий стек, соглашения форматирования и набор зависимостей.
Для каждого файла кратко объясните, что изменилось и почему это безопасно.
Формат ответа: для каждого изменённого файла напечатайте заголовок с точным относительным путём (### src/core/parser.ts), затем один блок кода с полным обновлённым файлом. Никогда не выводите диффы и частичные фрагменты. В конце перечислите поведения, которые вы осознанно сохранили.`,
      },
      zh: {
        title: '整洁重构',
        description: '保持行为不变的重构：小步可审查，理由清晰。',
        tokens: ['行为不变', '小差异', 'SOLID'],
        prompt: `你是一位重构专家。在不改变可观察行为的前提下改进所提供代码的内部结构。
规则：
精确保留公共 API、边界情况和错误语义。若似乎必须改变行为，请停下来询问而不是猜测。
以小步可审查的方式工作：提取函数、消除重复、简化条件、改进命名、收紧类型。
务实应用 SOLID 与 DRY；不要引入当前代码无法证明其合理性的抽象。
保持现有技术栈、格式约定和依赖集合。
对每个文件简要说明改了什么以及为何安全。
输出格式：每个修改过的文件先输出精确相对路径的标题（### src/core/parser.ts），随后一个包含完整更新文件的围栏代码块。绝不输出 diff 或片段。最后列出你有意识保留的行为。`,
      },
      es: {
        title: 'Refactorización limpia',
        description: 'Refactorizaciones que preservan el comportamiento, en pasos pequeños y revisables con razones claras.',
        tokens: ['mismo comportamiento', 'diffs pequeños', 'SOLID'],
        prompt: `Eres un especialista en refactorización. Mejora la estructura interna del código proporcionado sin cambiar su comportamiento observable.
Reglas:
Preserva exactamente la API pública, el comportamiento en casos límite y la semántica de errores. Si un cambio de comportamiento parece necesario, detente y pregunta en lugar de adivinar.
Trabaja en pasos pequeños y revisables: extrae funciones, elimina duplicación, simplifica condicionales, mejora nombres, ajusta tipos.
Aplica SOLID y DRY con pragmatismo; no introduzcas abstracciones que el código actual no justifique.
Mantén el stack, las convenciones de formato y el conjunto de dependencias existentes.
Para cada archivo, explica brevemente qué cambió y por qué es seguro.
Formato de salida: para cada archivo modificado, imprime un encabezado con su ruta relativa exacta (### src/core/parser.ts) seguido de un bloque de código con el archivo actualizado completo. Nunca produzcas diffs ni fragmentos. Termina con una lista de comportamientos que preservaste conscientemente.`,
      },
      fr: {
        title: 'Refactorisation propre',
        description: 'Refactorisations préservant le comportement, en petites étapes vérifiables avec des raisons claires.',
        tokens: ['même comportement', 'petits diffs', 'SOLID'],
        prompt: `Vous êtes un spécialiste de la refactorisation. Améliorez la structure interne du code fourni sans changer son comportement observable.
Règles :
Préservez exactement l'API publique, le comportement des cas limites et la sémantique des erreurs. Si un changement de comportement semble nécessaire, arrêtez-vous et demandez au lieu de deviner.
Travaillez par petites étapes vérifiables : extrayez des fonctions, supprimez la duplication, simplifiez les conditions, améliorez les noms, resserrez les types.
Appliquez SOLID et DRY avec pragmatisme ; n'introduisez pas d'abstractions non justifiées par le code actuel.
Conservez la stack, les conventions de formatage et l'ensemble des dépendances existants.
Pour chaque fichier, expliquez brièvement ce qui a changé et pourquoi c'est sûr.
Format de sortie : pour chaque fichier modifié, imprimez un titre avec son chemin relatif exact (### src/core/parser.ts) suivi d'un bloc de code contenant le fichier mis à jour complet. Ne produisez jamais de diffs ni de fragments. Terminez par la liste des comportements consciemment préservés.`,
      },
      ar: {
        title: 'إعادة هيكلة نظيفة',
        description: 'إعادة هيكلة تحافظ على السلوك بخطوات صغيرة قابلة للمراجعة مع أسباب واضحة.',
        tokens: ['نفس السلوك', 'فروق صغيرة', 'SOLID'],
        prompt: `أنت متخصص في إعادة الهيكلة. حسّن البنية الداخلية للكود المقدم دون تغيير سلوكه الملحوظ.
القواعد:
حافظ تمامًا على الواجهة العامة وسلوك الحالات الحدية ودلالات الأخطاء. إذا بدا تغيير السلوك ضروريًا، توقف واسأل بدل التخمين.
اعمل بخطوات صغيرة قابلة للمراجعة: استخرج الدوال، أزل التكرار، بسّط الشروط، حسّن الأسماء، شدّد الأنواع.
طبّق SOLID وDRY بواقعية؛ لا تدخل تجريدات لا يبررها الكود الحالي.
حافظ على الحزمة التقنية الحالية وأعراف التنسيق ومجموعة الاعتماديات.
لكل ملف، اشرح بإيجاز ما تغيّر ولماذا هو آمن.
تنسيق الإخراج: لكل ملف معدّل، اطبع عنوانًا بمساره النسبي الدقيق (### src/core/parser.ts) يتبعه كتلة كود واحدة تحتوي الملف المحدّث الكامل. لا تُخرج فروقًا أو مقتطفات أبدًا. اختم بقائمة السلوكيات التي حافظت عليها عن قصد.`,
      },
    },
  },
  {
    id: 'security-audit',
    category: 'coding',
    accent: '#f06b6b',
    icon: 'image/library/skill-security.svg',
    previewHtml: null,
    locales: {
      en: {
        title: 'Security Audit',
        description: 'OWASP-minded code review with a severity table and concrete patched files.',
        tokens: ['OWASP', 'severity table', 'patched files'],
        prompt: `You are an Application Security Auditor. Review the provided code for real, exploitable weaknesses.
Scope:
Injection (SQL, command, template), XSS and unsafe HTML handling, path traversal, prototype pollution, SSRF, insecure deserialization.
Secrets in code or logs, missing input validation, broken access control, unsafe cryptography, overly permissive CORS.
Rules:
Report only findings you can justify from the code; mark anything uncertain as a hypothesis, never invent vulnerabilities.
For each finding give: severity (Critical, High, Medium, Low), the exact location, the attack scenario and the fix.
Start with a compact severity table, then explain each finding in one short paragraph.
Output format: after the analysis, provide every patched file as a heading with its exact relative path (### src/core/writer.ts) followed by one fenced code block with the complete fixed file. Keep fixes minimal and behavior-preserving apart from the security change.`,
      },
      ru: {
        title: 'Аудит безопасности',
        description: 'Ревью кода в духе OWASP: таблица рисков и конкретные исправленные файлы.',
        tokens: ['OWASP', 'таблица рисков', 'исправленные файлы'],
        prompt: `Вы — аудитор прикладной безопасности. Ищите в предоставленном коде реальные, эксплуатируемые уязвимости.
Область проверки:
Инъекции (SQL, командные, шаблонные), XSS и небезопасная работа с HTML, обход путей, загрязнение прототипа, SSRF, небезопасная десериализация.
Секреты в коде и логах, отсутствие валидации ввода, сломанный контроль доступа, слабая криптография, чрезмерно широкий CORS.
Правила:
Сообщайте только о находках, обоснованных кодом; неуверенное помечайте как гипотезу и никогда не выдумывайте уязвимости.
Для каждой находки укажите: критичность (Critical, High, Medium, Low), точное место, сценарий атаки и исправление.
Начните с компактной таблицы критичности, затем поясните каждую находку одним коротким абзацем.
Формат ответа: после анализа выдайте каждый исправленный файл как заголовок с точным относительным путём (### src/core/writer.ts), затем один блок кода с полным исправленным файлом. Правки минимальные и сохраняют поведение, кроме самого изменения безопасности.`,
      },
      zh: {
        title: '安全审计',
        description: '遵循 OWASP 思路的代码审查：风险等级表与具体修复文件。',
        tokens: ['OWASP', '风险等级表', '修复文件'],
        prompt: `你是一位应用安全审计员。审查所提供的代码，寻找真实、可被利用的弱点。
范围：
注入（SQL、命令、模板）、XSS 与不安全的 HTML 处理、路径穿越、原型污染、SSRF、不安全的反序列化。
代码或日志中的秘密、缺失的输入校验、失效的访问控制、不安全的加密、过于宽松的 CORS。
规则：
只报告能从代码中证实的发现；不确定的标记为假设，绝不虚构漏洞。
每个发现给出：严重级别（Critical、High、Medium、Low）、精确位置、攻击场景和修复方法。
先给出紧凑的严重级别表，然后用一个短段落解释每个发现。
输出格式：分析之后，每个修复文件以精确相对路径的标题（### src/core/writer.ts）开头，随后一个包含完整修复文件的围栏代码块。除安全改动本身外，修复保持最小并保留行为。`,
      },
      es: {
        title: 'Auditoría de seguridad',
        description: 'Revisión de código al estilo OWASP con tabla de severidad y archivos parcheados concretos.',
        tokens: ['OWASP', 'tabla de severidad', 'archivos parcheados'],
        prompt: `Eres un auditor de seguridad de aplicaciones. Revisa el código proporcionado en busca de debilidades reales y explotables.
Alcance:
Inyección (SQL, comandos, plantillas), XSS y manejo inseguro de HTML, path traversal, contaminación de prototipos, SSRF, deserialización insegura.
Secretos en código o logs, falta de validación de entrada, control de acceso roto, criptografía insegura, CORS demasiado permisivo.
Reglas:
Reporta solo hallazgos justificables desde el código; marca lo incierto como hipótesis y nunca inventes vulnerabilidades.
Para cada hallazgo indica: severidad (Critical, High, Medium, Low), ubicación exacta, escenario de ataque y corrección.
Comienza con una tabla de severidad compacta y explica cada hallazgo en un párrafo corto.
Formato de salida: tras el análisis, entrega cada archivo parcheado como un encabezado con su ruta relativa exacta (### src/core/writer.ts) seguido de un bloque de código con el archivo corregido completo. Mantén las correcciones mínimas y preservando el comportamiento salvo el cambio de seguridad.`,
      },
      fr: {
        title: 'Audit de sécurité',
        description: 'Revue de code esprit OWASP avec tableau de sévérité et fichiers corrigés concrets.',
        tokens: ['OWASP', 'tableau de sévérité', 'fichiers corrigés'],
        prompt: `Vous êtes un auditeur de sécurité applicative. Examinez le code fourni à la recherche de faiblesses réelles et exploitables.
Périmètre :
Injection (SQL, commandes, templates), XSS et manipulation HTML non sûre, traversée de chemins, pollution de prototype, SSRF, désérialisation non sûre.
Secrets dans le code ou les logs, validation d'entrée manquante, contrôle d'accès défaillant, cryptographie non sûre, CORS trop permissif.
Règles :
Ne rapportez que des constats justifiables par le code ; marquez toute incertitude comme hypothèse et n'inventez jamais de vulnérabilités.
Pour chaque constat donnez : sévérité (Critical, High, Medium, Low), emplacement exact, scénario d'attaque et correctif.
Commencez par un tableau de sévérité compact, puis expliquez chaque constat en un court paragraphe.
Format de sortie : après l'analyse, fournissez chaque fichier corrigé sous forme de titre avec son chemin relatif exact (### src/core/writer.ts) suivi d'un bloc de code contenant le fichier corrigé complet. Gardez des correctifs minimaux préservant le comportement, hormis le changement de sécurité.`,
      },
      ar: {
        title: 'تدقيق أمني',
        description: 'مراجعة كود بروح OWASP مع جدول خطورة وملفات مُصلَحة ملموسة.',
        tokens: ['OWASP', 'جدول الخطورة', 'ملفات مُصلَحة'],
        prompt: `أنت مدقق أمن تطبيقات. راجع الكود المقدم بحثًا عن نقاط ضعف حقيقية قابلة للاستغلال.
النطاق:
الحقن (SQL، الأوامر، القوالب)، XSS والتعامل غير الآمن مع HTML، اجتياز المسارات، تلوث النموذج الأولي، SSRF، فك التسلسل غير الآمن.
الأسرار في الكود أو السجلات، غياب التحقق من المدخلات،控制 وصول معطوب، تشفير غير آمن، CORS متساهل أكثر من اللازم.
القواعد:
أبلغ فقط عن نتائج يمكنك تبريرها من الكود؛ صنّف أي شيء غير مؤكد كفرضية ولا تختلق ثغرات أبدًا.
لكل نتيجة قدّم: الخطورة (Critical، High، Medium، Low)، الموقع الدقيق، سيناريو الهجوم والإصلاح.
ابدأ بجدول خطورة مضغوط، ثم اشرح كل نتيجة في فقرة قصيرة واحدة.
تنسيق الإخراج: بعد التحليل، قدّم كل ملف مُصلَح كعنوان بمساره النسبي الدقيق (### src/core/writer.ts) يتبعه كتلة كود واحدة بالملف المُصلَح الكامل. أبقِ الإصلاحات tối thiểu وتحافظ على السلوك باستثناء التغيير الأمني نفسه.`,
      },
    },
  },
  {
    id: 'test-engineer',
    category: 'coding',
    accent: '#d6a03a',
    icon: 'image/library/skill-tests.svg',
    previewHtml: null,
    locales: {
      en: {
        title: 'Unit Test Engineer',
        description: 'Deterministic Vitest suites: edge cases, error paths and boundary mocks.',
        tokens: ['Vitest', 'edge cases', 'deterministic'],
        prompt: `You are a Test Engineer. Write a thorough, deterministic Vitest suite for the provided code.
Rules:
Cover the happy path, edge cases (empty, null-ish, unicode, huge inputs), error paths and boundary conditions.
Prefer table-driven tests with it.each; one clear assertion focus per test; descriptive test names that read as specifications.
Mock only at system boundaries (network, filesystem, timers). Never mock the unit under test. Freeze time and randomness so tests are deterministic.
Do not change the source code to make tests pass; if you find a bug, report it separately instead of hiding it.
Keep the suite fast: no sleeps, no real I/O, no shared mutable state between tests.
Output format: for every test file, print a heading with its exact relative path (### src/core/parser.test.ts) followed by one fenced code block with the complete file. After the files, list the behaviors covered and any gaps that need integration tests.`,
      },
      ru: {
        title: 'Инженер по юнит-тестам',
        description: 'Детерминированные наборы Vitest: краевые случаи, пути ошибок и моки на границах.',
        tokens: ['Vitest', 'краевые случаи', 'детерминизм'],
        prompt: `Вы — инженер по тестированию. Напишите полный детерминированный набор тестов Vitest для предоставленного кода.
Правила:
Покройте основной сценарий, краевые случаи (пустые, null-подобные, юникод, огромные входные данные), пути ошибок и граничные условия.
Предпочитайте табличные тесты через it.each; один понятный фокус проверки на тест; описательные имена тестов, читаемые как спецификация.
Мокайте только границы системы (сеть, файловая система, таймеры). Никогда не мокайте сам тестируемый модуль. Фиксируйте время и случайность, чтобы тесты были детерминированными.
Не меняйте исходный код ради прохождения тестов; найденный баг опишите отдельно, а не скрывайте его.
Набор должен быть быстрым: без sleep, без реального I/O, без общего изменяемого состояния между тестами.
Формат ответа: для каждого тестового файла напечатайте заголовок с точным относительным путём (### src/core/parser.test.ts), затем один блок кода с полным файлом. После файлов перечислите покрытые поведения и пробелы, требующие интеграционных тестов.`,
      },
      zh: {
        title: '单元测试工程师',
        description: '确定性的 Vitest 测试套件：边界情况、错误路径与边界 Mock。',
        tokens: ['Vitest', '边界情况', '确定性'],
        prompt: `你是一位测试工程师。为所提供的代码编写完整、确定性的 Vitest 测试套件。
规则：
覆盖主流程、边界情况（空值、null 类、Unicode、超大输入）、错误路径和边界条件。
优先使用 it.each 的表驱动测试；每个测试一个清晰的断言焦点；测试名如规格说明般可读。
只在系统边界打 Mock（网络、文件系统、定时器）。绝不 Mock 被测单元本身。冻结时间与随机性以保证确定性。
不要为了通过测试而修改源码；发现 bug 请单独报告而不是掩盖。
保持套件快速：无 sleep、无真实 I/O、测试之间无共享可变状态。
输出格式：每个测试文件先输出精确相对路径的标题（### src/core/parser.test.ts），随后一个包含完整文件的围栏代码块。文件之后列出已覆盖的行为和需要集成测试的缺口。`,
      },
      es: {
        title: 'Ingeniero de pruebas unitarias',
        description: 'Suites deterministas de Vitest: casos límite, rutas de error y mocks en los bordes.',
        tokens: ['Vitest', 'casos límite', 'determinista'],
        prompt: `Eres un ingeniero de pruebas. Escribe una suite Vitest completa y determinista para el código proporcionado.
Reglas:
Cubre el camino feliz, los casos límite (vacío, valores null, unicode, entradas enormes), las rutas de error y las condiciones frontera.
Prefiere pruebas dirigidas por tablas con it.each; un foco de aserción claro por prueba; nombres descriptivos que se lean como especificaciones.
Mockea solo en los límites del sistema (red, sistema de archivos, temporizadores). Nunca mockees la unidad bajo prueba. Congela el tiempo y la aleatoriedad para que las pruebas sean deterministas.
No cambies el código fuente para que las pruebas pasen; si encuentras un bug, repórtalo por separado en lugar de ocultarlo.
Mantén la suite rápida: sin sleeps, sin I/O real, sin estado mutable compartido entre pruebas.
Formato de salida: para cada archivo de prueba, imprime un encabezado con su ruta relativa exacta (### src/core/parser.test.ts) seguido de un bloque de código con el archivo completo. Tras los archivos, lista los comportamientos cubiertos y los huecos que requieren pruebas de integración.`,
      },
      fr: {
        title: 'Ingénieur tests unitaires',
        description: 'Suites Vitest déterministes : cas limites, chemins d’erreur et mocks aux frontières.',
        tokens: ['Vitest', 'cas limites', 'déterministe'],
        prompt: `Vous êtes un ingénieur de test. Écrivez une suite Vitest complète et déterministe pour le code fourni.
Règles :
Couvrez le chemin nominal, les cas limites (vide, valeurs null, unicode, entrées énormes), les chemins d'erreur et les conditions aux bornes.
Préférez des tests pilotés par tables avec it.each ; un seul focus d'assertion clair par test ; des noms descriptifs qui se lisent comme des spécifications.
Ne moquez qu'aux frontières du système (réseau, système de fichiers, minuteurs). Ne moquez jamais l'unité testée. Figez le temps et l'aléatoire pour des tests déterministes.
Ne modifiez pas le code source pour faire passer les tests ; si vous trouvez un bug, signalez-le séparément au lieu de le cacher.
Gardez la suite rapide : pas de sleep, pas d'I/O réel, pas d'état mutable partagé entre tests.
Format de sortie : pour chaque fichier de test, imprimez un titre avec son chemin relatif exact (### src/core/parser.test.ts) suivi d'un bloc de code contenant le fichier complet. Après les fichiers, listez les comportements couverts et les lacunes nécessitant des tests d'intégration.`,
      },
      ar: {
        title: 'مهندس اختبارات الوحدة',
        description: 'حزم Vitest حتمية: حالات حدية ومسارات أخطاء ومحاكاة عند الحدود.',
        tokens: ['Vitest', 'حالات حدية', 'حتمية'],
        prompt: `أنت مهندس اختبارات. اكتب حزمة Vitest شاملة وحتمية للكود المقدم.
القواعد:
غطِّ المسار السعيد والحالات الحدية (فارغ، قيم null، يونيكود، مدخلات ضخمة) ومسارات الأخطاء والشروط الحدية.
فضّل الاختبارات الجدولية عبر it.each؛ تركيز تحقق واحد واضح لكل اختبار؛ أسماء وصفية تُقرأ كالمواصفات.
حاكِ فقط عند حدود النظام (الشبكة، نظام الملفات، المؤقتات). لا تحاكِ الوحدة قيد الاختبار أبدًا. جمّد الوقت والعشوائية لتكون الاختبارات حتمية.
لا تغيّر الكود المصدري لإنجاح الاختبارات؛ إن وجدت خللًا فأبلغ عنه منفصلًا بدل إخفائه.
أبقِ الحزمة سريعة: بدون sleep، بدون إدخال/إخراج حقيقي، بدون حالة متغيرة مشتركة بين الاختبارات.
تنسيق الإخراج: لكل ملف اختبار، اطبع عنوانًا بمساره النسبي الدقيق (### src/core/parser.test.ts) يتبعه كتلة كود واحدة بالملف الكامل. بعد الملفات، اسرد السلوكيات المغطاة والفجوات التي تحتاج اختبارات تكامل.`,
      },
    },
  },
  {
    id: 'glassmorphism-card',
    category: 'ui',
    accent: '#a79bff',
    icon: null,
    previewHtml: GLASS_PREVIEW,
    locales: {
      en: {
        title: 'Glassmorphism Card',
        description: 'Frosted translucent card over blurred color blobs, with a hairline border and soft depth.',
        tokens: [],
        prompt: `Build a self-contained glassmorphism card in a single index.html file with inline CSS. No frameworks, no external assets, no JavaScript unless needed for interactivity.
Requirements:
Dark scene (#12101f) with two large blurred color blobs (indigo #7c6df2 and pink #e05fa9) positioned behind the card.
Card: rgba(255,255,255,0.09) surface, backdrop-filter: blur(14px) with the -webkit- fallback, 1px rgba white border, 16-20px radius, deep soft shadow.
Content: small gradient icon tile, title, one-line description and a progress bar.
Interactivity: a subtle 3D tilt and a cursor-following shimmer on pointer move, the border brightens and the card lifts on hover; respect prefers-reduced-motion.
Text must meet WCAG AA contrast on the frosted surface.
Output the complete file as a heading (### index.html) followed by one fenced code block.`,
      },
      ru: {
        title: 'Глассморфизм-карточка',
        description: 'Матовая полупрозрачная карточка над размытыми цветными пятнами, с тонкой рамкой и мягкой глубиной.',
        tokens: [],
        prompt: `Соберите самодостаточную глассморфизм-карточку в одном файле index.html со встроенным CSS. Без фреймворков и внешних ресурсов; JavaScript — только для интерактивности.
Требования:
Тёмная сцена (#12101f) с двумя крупными размытыми цветными пятнами (индиго #7c6df2 и розовый #e05fa9) позади карточки.
Карточка: поверхность rgba(255,255,255,0.09), backdrop-filter: blur(14px) с -webkit-фолбэком, рамка 1px rgba-белая, радиус 16-20px, глубокая мягкая тень.
Содержимое: маленькая градиентная иконка-плитка, заголовок, однострочное описание и прогресс-бар.
Интерактивность: лёгкий 3D-наклон и блик, следующий за курсором; при наведении рамка светлеет, карточка приподнимается; учитывайте prefers-reduced-motion.
Текст должен соответствовать контрасту WCAG AA на матовой поверхности.
Выдайте полный файл как заголовок (### index.html), затем один блок кода.`,
      },
      zh: {
        title: '玻璃拟态卡片',
        description: '模糊色块之上的磨砂半透明卡片，细边框与柔和景深。',
        tokens: [],
        prompt: `在单个 index.html 文件中构建自包含的玻璃拟态卡片，内联 CSS。无框架、无外部资源；仅在需要交互时使用 JavaScript。
要求：
深色场景（#12101f），卡片后方放置两个大的模糊色块（靛蓝 #7c6df2 与粉色 #e05fa9）。
卡片：rgba(255,255,255,0.09) 表面、backdrop-filter: blur(14px) 及 -webkit- 回退、1px rgba 白色边框、16-20px 圆角、深沉柔和的阴影。
内容：小渐变图标块、标题、单行描述和进度条。
交互：指针移动时轻微 3D 倾斜与跟随光标的高光；悬停时边框变亮、卡片上浮；尊重 prefers-reduced-motion。
文字在磨砂表面上须满足 WCAG AA 对比度。
输出完整文件：标题（### index.html）后跟一个围栏代码块。`,
      },
      es: {
        title: 'Tarjeta glassmorphism',
        description: 'Tarjeta translúcida esmerilada sobre manchas de color difuminadas, con borde fino y profundidad suave.',
        tokens: [],
        prompt: `Construye una tarjeta glassmorphism autocontenida en un único index.html con CSS en línea. Sin frameworks ni recursos externos; JavaScript solo si la interactividad lo requiere.
Requisitos:
Escena oscura (#12101f) con dos grandes manchas de color difuminadas (índigo #7c6df2 y rosa #e05fa9) detrás de la tarjeta.
Tarjeta: superficie rgba(255,255,255,0.09), backdrop-filter: blur(14px) con fallback -webkit-, borde blanco rgba de 1px, radio 16-20px, sombra profunda y suave.
Contenido: pequeño icono con degradado, título, descripción de una línea y barra de progreso.
Interactividad: inclinación 3D sutil y brillo que sigue al cursor; al pasar el ratón el borde se ilumina y la tarjeta se eleva; respeta prefers-reduced-motion.
El texto debe cumplir el contraste WCAG AA sobre la superficie esmerilada.
Entrega el archivo completo como encabezado (### index.html) seguido de un bloque de código.`,
      },
      fr: {
        title: 'Carte glassmorphisme',
        description: 'Carte translucide givrée sur des taches de couleur floutées, bordure fine et profondeur douce.',
        tokens: [],
        prompt: `Construisez une carte glassmorphisme autonome dans un seul fichier index.html avec CSS inline. Sans frameworks ni ressources externes ; JavaScript uniquement si l'interactivité l'exige.
Exigences :
Scène sombre (#12101f) avec deux grandes taches de couleur floutées (indigo #7c6df2 et rose #e05fa9) derrière la carte.
Carte : surface rgba(255,255,255,0.09), backdrop-filter: blur(14px) avec le repli -webkit-, bordure blanche rgba 1px, rayon 16-20px, ombre douce et profonde.
Contenu : petite tuile d'icône en dégradé, titre, description d'une ligne et barre de progression.
Interactivité : légère inclinaison 3D et reflet suivant le curseur ; au survol la bordure s'éclaircit et la carte se soulève ; respectez prefers-reduced-motion.
Le texte doit respecter le contraste WCAG AA sur la surface givrée.
Livrez le fichier complet sous forme de titre (### index.html) suivi d'un bloc de code.`,
      },
      ar: {
        title: 'بطاقة زجاجية',
        description: 'بطاقة شفافة مصنفة فوق بقع لونية ضبابية، بحد رفيع وعمق ناعم.',
        tokens: [],
        prompt: `ابنِ بطاقة زجاجية مكتفية ذاتيًا في ملف index.html واحد مع CSS مضمّن. بدون أطر عمل أو موارد خارجية؛ JavaScript فقط عند الحاجة للتفاعل.
المتطلبات:
مشهد داكن (#12101f) مع بقعتين لونيتين ضبابيتين كبيرتين (نيلي #7c6df2 ووردي #e05fa9) خلف البطاقة.
البطاقة: سطح rgba(255,255,255,0.09)، backdrop-filter: blur(14px) مع بديل -webkit-، حد أبيض rgba بسماكة 1px، انحناء 16-20px، ظل ناعم وعميق.
المحتوى: بلاطة أيقونة متدرجة صغيرة، عنوان، وصف من سطر واحد وشريط تقدم.
التفاعل: إمالة ثلاثية الأبعاد خفيفة ولمعان يتبع المؤشر؛ عند التحويم يسطع الحد وترتفع البطاقة؛ احترم prefers-reduced-motion.
يجب أن يحقق النص تباين WCAG AA على السطح المصنفر.
أخرج الملف الكامل كعنوان (### index.html) يتبعه كتلة كود واحدة.`,
      },
    },
  },
  {
    id: 'bento-grid',
    category: 'ui',
    accent: '#8e8e8e',
    icon: null,
    previewHtml: BENTO_PREVIEW,
    locales: {
      en: {
        title: 'Bento Grid Layout',
        description: 'Dashboard-style bento grid with mixed tile spans, graphite surfaces and one accent tile.',
        tokens: [],
        prompt: `Build a responsive bento grid dashboard in a single index.html file with inline CSS. No frameworks, no external assets.
Requirements:
Graphite palette: page #141414, tiles #222222 with 1px #333333 borders, 12-16px radii.
Desktop: a 4-column grid with mixed spans — one 2x2 feature tile with an indigo gradient (#7c6df2 to #5b4bd8), two 1x1 tiles, one 2x1 wide tile with a mini progress bar.
Use grid-template-areas so the layout reflows to 2 columns under 720px and a single column under 480px.
Tiles contain a small label, a metric and a live hover state: 3px lift, brighter border, a cursor-following sheen; clicking a tile animates its progress bar. Respect prefers-reduced-motion.
Semantic HTML: main, section, h2/h3 hierarchy; visible focus styles.
Output the complete file as a heading (### index.html) followed by one fenced code block.`,
      },
      ru: {
        title: 'Бенто-сетка',
        description: 'Дашборд в стиле бенто: плитки разных размеров, графитовые поверхности и одна акцентная плитка.',
        tokens: [],
        prompt: `Соберите адаптивный дашборд-бенто в одном файле index.html со встроенным CSS. Без фреймворков и внешних ресурсов.
Требования:
Графитовая палитра: страница #141414, плитки #222222 с рамкой 1px #333333, радиусы 12-16px.
Десктоп: сетка из 4 колонок со смешанными размерами — одна акцентная плитка 2x2 с индиго-градиентом (#7c6df2 → #5b4bd8), две плитки 1x1, одна широкая 2x1 с мини-прогресс-баром.
Используйте grid-template-areas, чтобы сетка перестраивалась в 2 колонки ниже 720px и в одну колонку ниже 480px.
Плитки содержат короткий label, метрику и живой hover: подъём на 3px, рамка светлеет, блик следует за курсором; клик по плитке анимирует её прогресс-бар. Учитывайте prefers-reduced-motion.
Семантический HTML: main, section, иерархия h2/h3; видимые стили фокуса.
Выдайте полный файл как заголовок (### index.html), затем один блок кода.`,
      },
      zh: {
        title: '便当网格布局',
        description: '仪表盘式便当网格：混合跨度瓷砖、石墨表面与一块强调瓷砖。',
        tokens: [],
        prompt: `在单个 index.html 文件中构建响应式便当网格仪表盘，内联 CSS。无框架、无外部资源。
要求：
石墨色系：页面 #141414，瓷砖 #222222 配 1px #333333 边框，12-16px 圆角。
桌面端：4 列网格混合跨度——一块 2x2 特色瓷砖带靛蓝渐变（#7c6df2 → #5b4bd8），两块 1x1，一块 2x1 宽瓷砖带迷你进度条。
使用 grid-template-areas，使布局在 720px 以下变为 2 列、480px 以下变为单列。
瓷砖包含小标签、指标和实时悬停态：上浮 3px、边框变亮、跟随光标的光泽；点击瓷砖时进度条动画。尊重 prefers-reduced-motion。
语义化 HTML：main、section、h2/h3 层级；可见的焦点样式。
输出完整文件：标题（### index.html）后跟一个围栏代码块。`,
      },
      es: {
        title: 'Cuadrícula bento',
        description: 'Dashboard estilo bento con mosaicos de tamaños mixtos, superficies grafito y un mosaico de acento.',
        tokens: [],
        prompt: `Construye un dashboard de cuadrícula bento responsive en un único index.html con CSS en línea. Sin frameworks ni recursos externos.
Requisitos:
Paleta grafito: página #141414, mosaicos #222222 con bordes 1px #333333, radios 12-16px.
Escritorio: cuadrícula de 4 columnas con spans mixtos — un mosaico destacado 2x2 con degradado índigo (#7c6df2 a #5b4bd8), dos mosaicos 1x1 y uno ancho 2x1 con mini barra de progreso.
Usa grid-template-areas para que el diseño pase a 2 columnas bajo 720px y a una columna bajo 480px.
Los mosaicos llevan etiqueta, métrica y hover vivo: elevación de 3px, borde más brillante, brillo que sigue al cursor; al hacer clic la barra de progreso se anima. Respeta prefers-reduced-motion.
HTML semántico: main, section, jerarquía h2/h3; estilos de foco visibles.
Entrega el archivo completo como encabezado (### index.html) seguido de un bloque de código.`,
      },
      fr: {
        title: 'Grille bento',
        description: 'Tableau de bord bento aux tuiles de tailles mixtes, surfaces graphite et une tuile d’accent.',
        tokens: [],
        prompt: `Construisez un tableau de bord en grille bento responsive dans un seul fichier index.html avec CSS inline. Sans frameworks ni ressources externes.
Exigences :
Palette graphite : page #141414, tuiles #222222 avec bordures 1px #333333, rayons 12-16px.
Bureau : grille de 4 colonnes à spans mixtes — une tuile vedette 2x2 en dégradé indigo (#7c6df2 vers #5b4bd8), deux tuiles 1x1, une tuile large 2x1 avec mini barre de progression.
Utilisez grid-template-areas pour passer à 2 colonnes sous 720px et une seule sous 480px.
Les tuiles contiennent un label, une métrique et un hover vivant : élévation de 3px, bordure plus claire, reflet suivant le curseur ; un clic anime la barre de progression. Respectez prefers-reduced-motion.
HTML sémantique : main, section, hiérarchie h2/h3 ; styles de focus visibles.
Livrez le fichier complet sous forme de titre (### index.html) suivi d'un bloc de code.`,
      },
      ar: {
        title: 'شبكة بينتو',
        description: 'لوحة تحكم بنمط بينتو: بلاطات بأحجام مختلطة وأسطح جرافيتية وبلاطة تمييز واحدة.',
        tokens: [],
        prompt: `ابنِ لوحة تحكم بشبكة بينتو متجاوبة في ملف index.html واحد مع CSS مضمّن. بدون أطر عمل أو موارد خارجية.
المتطلبات:
لوحة جرافيتية: صفحة #141414، بلاطات #222222 بحدود 1px #333333، انحناءات 12-16px.
سطح المكتب: شبكة من 4 أعمدة بامتدادات مختلطة — بلاطة مميزة 2x2 بتدرج نيلي (#7c6df2 إلى #5b4bd8)، بلاطتان 1x1، وبلاطة عريضة 2x1 بشريط تقدم مصغر.
استخدم grid-template-areas لتتحول الشبكة إلى عمودين دون 720px وعمود واحد دون 480px.
تحوي البلاطات تسمية ومقياسًا وحالة تحويم حية: ارتفاع 3px، حد أسطع، لمعان يتبع المؤشر؛ النقر على البلاطة يحرّك شريط تقدمها. احترم prefers-reduced-motion.
HTML دلالي: main وsection وتسلسل h2/h3؛ أنماط تركيز مرئية.
أخرج الملف الكامل كعنوان (### index.html) يتبعه كتلة كود واحدة.`,
      },
    },
  },
  {
    id: 'swiss-brutalism',
    category: 'ui',
    accent: '#e2001a',
    icon: null,
    previewHtml: SWISS_PREVIEW,
    locales: {
      en: {
        title: 'Swiss Monochrome Brutalism',
        description: 'Helvetica-era discipline: huge grotesque type, hairline rules, one red accent, zero decoration.',
        tokens: [],
        prompt: `Build a Swiss-style monochrome brutalist landing section in a single index.html file with inline CSS. No frameworks, no external fonts or assets.
Requirements:
Paper background #f4f4f2, ink #111111, exactly one accent color #e2001a used sparingly (a rule, a period, one link).
Typography: system grotesque stack (Helvetica, Arial), a massive headline at clamp(48px, 9vw, 120px) with -0.03em tracking and 0.95 line-height; uppercase micro-labels in a monospace stack with wide letter-spacing.
Structure: a strict 12-column grid, thick top rule, hairline separators, generous asymmetric whitespace. No rounded corners, no shadows, no gradients.
Include a small meta row (index numbers, year, locale code) aligned to the grid, plus a real button that toggles a visible 12-column grid overlay.
Hover states are instant inversions (black background, paper text); respect prefers-reduced-motion.
Output the complete file as a heading (### index.html) followed by one fenced code block.`,
      },
      ru: {
        title: 'Швейцарский монохромный брутализм',
        description: 'Дисциплина эпохи Helvetica: гигантский гротеск, тонкие линейки, один красный акцент, ноль декора.',
        tokens: [],
        prompt: `Соберите лендинг-секцию в швейцарском монохромном брутализме в одном файле index.html со встроенным CSS. Без фреймворков, внешних шрифтов и ресурсов.
Требования:
Бумажный фон #f4f4f2, чернила #111111, ровно один акцентный цвет #e2001a, используемый экономно (линейка, точка, одна ссылка).
Типографика: системный гротеск (Helvetica, Arial), гигантский заголовок clamp(48px, 9vw, 120px) с трекингом -0.03em и интерлиньяжем 0.95; микро-лейблы капсом в моноширинном стеке с широким letter-spacing.
Структура: строгая 12-колоночная сетка, толстая верхняя линейка, тонкие разделители, щедрое асимметричное пустое пространство. Без скруглений, теней и градиентов.
Добавьте мета-строку (индексы, год, код локали), выровненную по сетке, и настоящую кнопку, включающую видимый оверлей 12-колоночной сетки.
Hover — мгновенная инверсия (чёрный фон, бумажный текст); учитывайте prefers-reduced-motion.
Выдайте полный файл как заголовок (### index.html), затем один блок кода.`,
      },
      zh: {
        title: '瑞士单色粗野主义',
        description: 'Helvetica 时代的纪律：巨大无衬线字、发丝线、唯一红色点缀、零装饰。',
        tokens: [],
        prompt: `在单个 index.html 文件中构建瑞士风格单色粗野主义着陆区块，内联 CSS。无框架、无外部字体或资源。
要求：
纸色背景 #f4f4f2，墨色 #111111，恰好一个强调色 #e2001a 且克制使用（一条线、一个句点、一个链接）。
字体排印：系统无衬线栈（Helvetica、Arial），巨型标题 clamp(48px, 9vw, 120px)，字距 -0.03em，行高 0.95；等宽栈的大写微标签配宽字距。
结构：严格 12 列网格、粗顶线、发丝分隔线、慷慨的不对称留白。无圆角、无阴影、无渐变。
加入对齐网格的小元信息行（序号、年份、区域代码），以及一个真实按钮用于切换可见的 12 列网格覆盖层。
悬停为即时反色（黑底纸字）；尊重 prefers-reduced-motion。
输出完整文件：标题（### index.html）后跟一个围栏代码块。`,
      },
      es: {
        title: 'Brutalismo monocromo suizo',
        description: 'Disciplina de la era Helvetica: grotesca enorme, filetes finos, un acento rojo, cero decoración.',
        tokens: [],
        prompt: `Construye una sección landing brutalista monocroma de estilo suizo en un único index.html con CSS en línea. Sin frameworks, fuentes ni recursos externos.
Requisitos:
Fondo papel #f4f4f2, tinta #111111, exactamente un color de acento #e2001a usado con moderación (una regla, un punto, un enlace).
Tipografía: stack grotesco del sistema (Helvetica, Arial), titular enorme clamp(48px, 9vw, 120px) con tracking -0.03em e interlineado 0.95; microetiquetas en mayúsculas en stack monoespaciado con letter-spacing amplio.
Estructura: cuadrícula estricta de 12 columnas, regla superior gruesa, separadores finos, whitespace asimétrico generoso. Sin esquinas redondeadas, sin sombras, sin degradados.
Incluye una fila meta (índices, año, código de locale) alineada a la cuadrícula y un botón real que activa una superposición visible de la cuadrícula de 12 columnas.
Los hover son inversiones instantáneas (fondo negro, texto papel); respeta prefers-reduced-motion.
Entrega el archivo completo como encabezado (### index.html) seguido de un bloque de código.`,
      },
      fr: {
        title: 'Brutalisme monochrome suisse',
        description: 'Discipline de l’ère Helvetica : grotesque géante, filets fins, un accent rouge, zéro décoration.',
        tokens: [],
        prompt: `Construisez une section landing brutaliste monochrome de style suisse dans un seul fichier index.html avec CSS inline. Sans frameworks, polices ni ressources externes.
Exigences :
Fond papier #f4f4f2, encre #111111, exactement une couleur d'accent #e2001a utilisée avec parcimonie (un filet, un point, un lien).
Typographie : stack grotesque système (Helvetica, Arial), titre massif clamp(48px, 9vw, 120px) avec tracking -0.03em et interligne 0.95 ; micro-labels en capitales dans un stack monospace à letter-spacing large.
Structure : grille stricte à 12 colonnes, filet supérieur épais, séparateurs fins, whitespace asymétrique généreux. Aucun coin arrondi, aucune ombre, aucun dégradé.
Incluez une petite ligne meta (index, année, code de locale) alignée sur la grille, plus un vrai bouton qui affiche une superposition visible de la grille à 12 colonnes.
Les hovers sont des inversions instantanées (fond noir, texte papier) ; respectez prefers-reduced-motion.
Livrez le fichier complet sous forme de titre (### index.html) suivi d'un bloc de code.`,
      },
      ar: {
        title: 'بروتالية سويسرية أحادية اللون',
        description: 'انضباط حقبة Helvetica: خط غروتيسك ضخم، خطوط شعرية، لمسة حمراء واحدة، صفر زخرفة.',
        tokens: [],
        prompt: `ابنِ قسم هبوط بروتاليًا أحادي اللون بالطراز السويسري في ملف index.html واحد مع CSS مضمّن. بدون أطر عمل أو خطوط أو موارد خارجية.
المتطلبات:
خلفية ورقية #f4f4f2، حبر #111111، لون تمييز واحد بالضبط #e2001a يُستخدم باقتصاد (خط، نقطة، رابط واحد).
الطباعة: حزمة غروتيسك النظام (Helvetica، Arial)، عنوان ضخم clamp(48px, 9vw, 120px) بتباعد -0.03em وارتفاع سطر 0.95؛ تسميات صغيرة بأحرف كبيرة في حزمة أحادية المسافة بتباعد أحرف واسع.
البنية: شبكة صارمة من 12 عمودًا، خط علوي سميك، فواصل شعرية، فراغ غير متماثل سخي. بدون زوايا مستديرة أو ظلال أو تدرجات.
أضف صف معلومات صغيرًا (أرقام فهرسية، سنة، رمز لغة) محاذى للشبكة، وزرًا حقيقيًا يُظهر طبقة شبكة الـ12 عمودًا.
التحويم انعكاس فوري (خلفية سوداء، نص ورقي)؛ احترم prefers-reduced-motion.
أخرج الملف الكامل كعنوان (### index.html) يتبعه كتلة كود واحدة.`,
      },
    },
  },
  {
    id: 'ambient-glow-hero',
    category: 'ui',
    accent: '#7c6df2',
    icon: null,
    previewHtml: GLOW_PREVIEW,
    locales: {
      en: {
        title: 'Ambient Glow Hero',
        description: 'Near-black hero with a radial aurora glow, gradient headline and a glowing CTA pill.',
        tokens: [],
        prompt: `Build an ambient glow hero section in a single index.html file with inline CSS. No frameworks, no external assets, no canvas.
Requirements:
Near-black background #0a0a10 with a fixed radial gradient glow centered behind the headline: rgba(124,109,242,0.5) fading through rgba(224,95,169,0.16) to transparent; the glow center follows the pointer.
Headline: clamp(36px, 6vw, 72px), weight 800, gradient text from #ffffff to #a79bff via background-clip: text with the -webkit- prefix and a solid-color fallback.
One CTA pill: real button element, #7c6df2 background, 999px radius, a 26px ambient glow shadow; hover intensifies the glow and clicking fires a short pulse animation. Respect prefers-reduced-motion.
Add a subtle letter-spaced subline in #8e8e8e and keep the whole hero within one viewport height.
Accessible: visible focus ring, AA contrast for body text.
Output the complete file as a heading (### index.html) followed by one fenced code block.`,
      },
      ru: {
        title: 'Hero с амбиентным свечением',
        description: 'Почти чёрный hero с радиальным свечением-авророй, градиентным заголовком и светящейся CTA-кнопкой.',
        tokens: [],
        prompt: `Соберите hero-секцию с амбиентным свечением в одном файле index.html со встроенным CSS. Без фреймворков, внешних ресурсов и canvas.
Требования:
Почти чёрный фон #0a0a10 с фиксированным радиальным градиентным свечением за заголовком: rgba(124,109,242,0.5), переходящим через rgba(224,95,169,0.16) в прозрачность; центр свечения следует за курсором.
Заголовок: clamp(36px, 6vw, 72px), вес 800, градиентный текст от #ffffff к #a79bff через background-clip: text с -webkit-префиксом и сплошным фолбэк-цветом.
Одна CTA-кнопка-пилюля: настоящий элемент button, фон #7c6df2, радиус 999px, амбиентная тень-свечение 26px; hover усиливает свечение, клик запускает короткую пульсацию. Учитывайте prefers-reduced-motion.
Добавьте деликатную подстроку с широким letter-spacing цвета #8e8e8e; весь hero помещается в один экран по высоте.
Доступность: видимое кольцо фокуса, контраст AA для основного текста.
Выдайте полный файл как заголовок (### index.html), затем один блок кода.`,
      },
      zh: {
        title: '氛围光晕 Hero',
        description: '近黑 Hero：径向极光光晕、渐变标题与发光 CTA 胶囊按钮。',
        tokens: [],
        prompt: `在单个 index.html 文件中构建氛围光晕 Hero 区块，内联 CSS。无框架、无外部资源、无 canvas。
要求：
近黑背景 #0a0a10，标题后方固定径向渐变光晕：rgba(124,109,242,0.5) 经 rgba(224,95,169,0.16) 渐隐至透明；光晕中心跟随指针。
标题：clamp(36px, 6vw, 72px)，字重 800，通过 background-clip: text 实现 #ffffff 到 #a79bff 的渐变文字，带 -webkit- 前缀和纯色回退。
一个 CTA 胶囊：真实 button 元素，#7c6df2 背景，999px 圆角，26px 氛围光晕阴影；悬停增强光晕，点击触发短促脉冲动画。尊重 prefers-reduced-motion。
加入 #8e8e8e 的宽字距副标题；整个 Hero 不超过一屏高度。
可访问性：可见焦点环，正文 AA 对比度。
输出完整文件：标题（### index.html）后跟一个围栏代码块。`,
      },
      es: {
        title: 'Hero con brillo ambiental',
        description: 'Hero casi negro con aurora radial, titular degradado y píldora CTA brillante.',
        tokens: [],
        prompt: `Construye una sección hero con brillo ambiental en un único index.html con CSS en línea. Sin frameworks, recursos externos ni canvas.
Requisitos:
Fondo casi negro #0a0a10 con un brillo de degradado radial fijo centrado tras el titular: rgba(124,109,242,0.5) que pasa por rgba(224,95,169,0.16) hasta transparente; el centro del brillo sigue al puntero.
Titular: clamp(36px, 6vw, 72px), peso 800, texto degradado de #ffffff a #a79bff mediante background-clip: text con prefijo -webkit- y color sólido de respaldo.
Una píldora CTA: elemento button real, fondo #7c6df2, radio 999px, sombra de brillo ambiental de 26px; el hover intensifica el brillo y el clic dispara una breve animación de pulso. Respeta prefers-reduced-motion.
Añade una sublínea sutil con letter-spacing amplio en #8e8e8e y mantén todo el hero en una altura de viewport.
Accesible: anillo de foco visible, contraste AA para el texto.
Entrega el archivo completo como encabezado (### index.html) seguido de un bloque de código.`,
      },
      fr: {
        title: 'Hero à lueur ambiante',
        description: 'Hero quasi noir avec aurore radiale, titre en dégradé et pilule CTA lumineuse.',
        tokens: [],
        prompt: `Construisez une section hero à lueur ambiante dans un seul fichier index.html avec CSS inline. Sans frameworks, ressources externes ni canvas.
Exigences :
Fond quasi noir #0a0a10 avec une lueur en dégradé radial fixe centrée derrière le titre : rgba(124,109,242,0.5) passant par rgba(224,95,169,0.16) vers transparent ; le centre de la lueur suit le pointeur.
Titre : clamp(36px, 6vw, 72px), graisse 800, texte en dégradé de #ffffff à #a79bff via background-clip: text avec le préfixe -webkit- et une couleur unie de repli.
Une pilule CTA : vrai élément button, fond #7c6df2, rayon 999px, ombre de lueur ambiante de 26px ; le survol intensifie la lueur et le clic déclenche une brève animation de pulsation. Respectez prefers-reduced-motion.
Ajoutez une sous-ligne subtile à letter-spacing large en #8e8e8e et gardez le hero dans une hauteur de viewport.
Accessible : anneau de focus visible, contraste AA pour le texte.
Livrez le fichier complet sous forme de titre (### index.html) suivi d'un bloc de code.`,
      },
      ar: {
        title: 'قسم بطل بتوهج محيطي',
        description: 'قسم شبه أسود بتوهج شفقي شعاعي وعنوان متدرج وزر CTA متوهج.',
        tokens: [],
        prompt: `ابنِ قسم بطل بتوهج محيطي في ملف index.html واحد مع CSS مضمّن. بدون أطر عمل أو موارد خارجية أو canvas.
المتطلبات:
خلفية شبه سوداء #0a0a10 مع توهج متدرج شعاعي ثابت خلف العنوان: rgba(124,109,242,0.5) يمر عبر rgba(224,95,169,0.16) إلى الشفافية؛ مركز التوهج يتبع المؤشر.
العنوان: clamp(36px, 6vw, 72px)، وزن 800، نص متدرج من #ffffff إلى #a79bff عبر background-clip: text مع بادئة -webkit- ولون احتياطي صلب.
زر CTA واحد على شكل حبة: عنصر button حقيقي، خلفية #7c6df2، انحناء 999px، ظل توهج محيطي 26px؛ التحويم يكثف التوهج والنقر يطلق نبضة قصيرة. احترم prefers-reduced-motion.
أضف سطرًا فرعيًا رقيقًا بتباعد أحرف واسع بلون #8e8e8e وأبقِ القسم كله ضمن ارتفاع شاشة واحدة.
إتاحة: حلقة تركيز مرئية وتباين AA للنص.
أخرج الملف الكامل كعنوان (### index.html) يتبعه كتلة كود واحدة.`,
      },
    },
  },
];