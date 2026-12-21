/* The one list of courses and simulations. The home page and the header of every simulation are built from it.
   Order of a course's groups here = order on its course page.
   A group is a lecture or a study unit; its page is its simulations, picked from a drop-down list.
   Adding a simulation = its HTML file + one entry in "sims" below (the first one opens when the lecture is opened).
   file: path from the course folder. A script (not JSON) so pages also work from disk (file://). */
window.CATALOG = {
  courses: [
    { slug: 'yesodot', title: 'יסודות הפיסיקה', number: '20125', dir: 'rtl', groups: [] },
    {
      slug: 'stat-mech', title: 'מכניקה סטטיסטית', number: '20314', dir: 'rtl',
      groups: [
        {
          id: 'lecture-03', title: 'הרצאה 3: הצבר הקנוני',
          sims: [
            {
              file: 'lecture-03/heat-work.html',
              title: 'חום ועבודה: האכלוסים זזים או הרמות זזות',
              desc: 'חלקיק בקופסה במגע עם אמבט חום. חימום משנה את ההסתברויות, הזזת הדופן מזיזה את הרמות; Q, W ו־dS = δQ/T נמדדים לאורך הדרך.',
            },
            {
              file: 'lecture-03/second-law.html',
              title: 'החוק השני: האנטרופיה היחסית D קטנה',
              desc: 'מערכת שמתחילה רחוק משיווי משקל ונרגעת. D(p‖p^eq) יורדת תמיד; האנטרופיה עולה במערכת מבודדת, ובמגע עם אמבט האנרגיה החופשית יורדת.',
            },
            {
              file: 'lecture-03/ising-entropy.html',
              title: 'דוגמה 1: האנטרופיה של שרשרת איזינג',
              desc: 'שרשרת ספינים מעגלית בטמפרטורה T: האנטרופיה בין ln 2 לבין הדעיכה 2J/T·e^(−2J/T), וקיבול החום.',
            },
            {
              file: 'lecture-03/covariance.html',
              title: 'דוגמה 2: השונות המשותפת cov(E,M) = −∂⟨M⟩/∂β',
              desc: 'דוגמים מצבים של שרשרת ספינים בשדה ומודדים את השונות המשותפת של האנרגיה והמגנטיזציה, מול השיפוע של ⟨M⟩(β).',
            },
            {
              file: 'lecture-03/einstein.html',
              title: 'המוצק של איינשטיין',
              desc: 'אוסצילטורים שמחליפים קוונטים עם אמבט חום: התפלגות בוז–איינשטיין, וקיבול החום שיורד לאפס בטמפרטורות נמוכות.',
            },
          ],
        },
        {
          id: 'lecture-04', title: 'הרצאה 4: מכניקה סטטיסטית קלאסית, מוצקים וקרינת גוף שחור',
          sims: [
            {
              file: 'lecture-04/gibbs-paradox.html',
              title: 'פרדוקס גיבס: למה מחלקים ב־N!',
              desc: 'מוציאים את המחיצה בין שתי קופסאות גז. בלי N! האנטרופיה עולה גם כשהגז זהה משני הצדדים; עם N! היא עולה רק כשהגזים שונים.',
            },
            {
              file: 'lecture-04/relativistic-gas.html',
              title: 'דוגמה: גז אידאלי יחסותי',
              desc: 'התפלגות התנע בין הגבול הקלסי לאולטרה־יחסותי, והאנרגיה הממוצעת שעוברת מ־3/2 kT ל־3 kT, עם פונקציית בסל K₂.',
            },
            {
              file: 'lecture-04/nonideal-box.html',
              title: 'דוגמה: הקופסה הלא אידאלית',
              desc: 'דפנות עם מדרגת פוטנציאל: האורך החסום ℓ(β), הגז ליד הדפנות, ותיקון לאנרגיה שדועך כמו N^(−1/3).',
            },
            {
              file: 'lecture-04/diatomic.html',
              title: 'גז דו־אטומי: הרוטציה והוויברציה',
              desc: 'קיבול החום עולה במדרגות מ־3/2 ל־5/2 ול־7/2 כשהרוטציה והוויברציה "מתעוררות", עם האכלוס של הרמות.',
            },
            {
              file: 'lecture-04/quantum-dot.html',
              title: 'דוגמה: גז של נקודות קוונטיות',
              desc: 'הרמות של אלקטרון בקופסה קטנה, האכלוס שלהן, ופונקציית החלוקה הפנימית בין שני הגבולות T ≪ Θ_E ו־T ≫ Θ_E.',
            },
            {
              file: 'lecture-04/reaction.html',
              title: 'דוגמה: ראקציה כימית, חמצן ואוזון',
              desc: 'שיווי המשקל 2O₃ ⇄ 3O₂ מהפוטנציאלים הכימיים: היחס n₃/n₂ כתלות בטמפרטורה ובצפיפות.',
            },
            {
              file: 'lecture-04/phonons.html',
              title: 'צפיפות המצבים: איינשטיין, דבאי והסריג המדויק',
              desc: 'g(ω) של שרשרת, סריג ריבועי וסריג קובי של קפיצים, מול דבאי ואיינשטיין, וקיבול החום שנובע מכל אחד: T³ מול דעיכה מעריכית.',
            },
            {
              file: 'lecture-04/planck.html',
              title: 'קרינת גוף שחור: ספירת האופנים וחוק פלאנק',
              desc: 'סופרים את האופנים בתוך מיכל וממשיכים לספקטרום: פלאנק מול ריילי–ג׳ינס, חוק וין ו־T⁴.',
            },
            {
              file: 'lecture-04/blackbody-box.html',
              title: 'דוגמה: גוף חם בתוך מיכל',
              desc: 'הגוף מתקרר ומחמם את הקרינה במיכל: CT₀ = CT + V·4σT⁴/c, פתרון גרפי, והלחץ על הדפנות.',
            },
            {
              file: 'lecture-04/fibre.html',
              title: 'דוגמה: קרינה בסיב אופטי (חד־ממדי)',
              desc: 'אופנים בדידים בסיב, הסכום שהופך לאינטגרל, האנרגיה ∝ T² והלחץ, מול המקרה התלת־ממדי.',
            },
          ],
        },
        {
          id: 'lecture-04-5', title: 'הרצאה 4.5: הפוטנציאל הכימי, הצבר הגרנד־קנוני וגזים לא אידאליים',
          sims: [
            {
              file: 'lecture-04-5/chemical-potential.html',
              title: 'הפוטנציאל הכימי: מתי החלקיקים מפסיקים לעבור',
              desc: 'שתי קופסאות מחליפות אנרגיה וחלקיקים. החלקיקים מפסיקים לזרום כשהפוטנציאלים הכימיים שווים, גם אם הצפיפויות שונות.',
            },
            {
              file: 'lecture-04-5/grand-ideal-gas.html',
              title: 'דוגמה: גז אידאלי בצבר הגרנד־קנוני',
              desc: 'סופרים חלקיקים באזור פתוח בתוך אמבט. ההיסטוגרמה מתכנסת להתפלגות פואסון, עם ⟨N⟩ = λV/λ_T³.',
            },
            {
              file: 'lecture-04-5/gibbs-ensemble.html',
              title: 'צבר גיבס: בוכנה בלחץ קבוע',
              desc: 'בוכנה שהחלקיקים דוחפים מתנודדת סביב הנפח הממוצע. הנפח מתפלג לפי צבר גיבס, ו־P⟨V⟩ = (N+1)kT.',
            },
            {
              file: 'lecture-04-5/ensemble-equivalence.html',
              title: 'שוויון הצברים בגבול התרמודינמי',
              desc: 'אותו גז בצבר המיקרו־קנוני, הקנוני והגרנד־קנוני. התנודות דועכות כמו 1/√N, והאנטרופיות מתלכדות.',
            },
            {
              file: 'lecture-04-5/virial.html',
              title: 'גז לא אידאלי: מהפוטנציאל אל משוואת המצב',
              desc: 'מקדם הויריאל B₂ מתוך הפוטנציאל בין המולקולות, ומשוואת ואן־דר־ואלס מול לחץ שנמדד מסימולציה של כדורים.',
            },
            {
              file: 'lecture-04-5/heat-in-ensembles.html',
              title: 'חום בצברים שונים: אנרגיה שנכנסת עם חלקיקים אינה חום',
              desc: 'חשבון של חום, עבודה וחלקיקים במערכת של ארבעה מצבים. החום הוא Σ(E − μN)dp, והוא שווה ל־∫T dS.',
            },
            {
              file: 'lecture-04-5/max-entropy.html',
              title: 'עקרון מקסום האנטרופיה: כל הצברים מעיקרון אחד',
              desc: 'מוסיפים אילוצים על הממוצעים, וההתפלגות עם האנטרופיה הגדולה ביותר היא בכל פעם צבר אחר.',
            },
            {
              file: 'lecture-04-5/microcanonical-gas.html',
              title: 'הגז האידאלי המיקרו־קנוני: נקודה על ספירה',
              desc: 'מצב אקראי של גז מבודד הוא נקודה על ספירה במרחב התנע. כש־N גדל, התנע של חלקיק אחד מתפלג לפי מקסוול־בולצמן.',
            },
          ],
        },
        {
          id: 'lecture-05', title: 'הרצאה 5: מכניקה סטטיסטית קוונטית',
          sims: [
            {
              file: 'lecture-05/counting.html',
              title: 'ספירת מצבים: כמה דרכים לחלק חלקיקים בין מצבים',
              desc: 'כל המצבים של כמה חלקיקים על כרטיסים: ברי הבחנה, בוזונים ופרמיונים, ומתי מותר לחלק ב־N!.',
            },
            {
              file: 'lecture-05/occupation.html',
              title: 'רמות האכלוס: פרמי־דיראק, בוז־איינשטיין והגבול הקלאסי',
              desc: 'רמות שמחליפות חלקיקים עם אמבט. הממוצע של כל רמה מתכנס להתפלגות שמתאימה לסוג החלקיקים.',
            },
            {
              file: 'lecture-05/density-of-states.html',
              title: 'צפיפות המצבים: סופרים נקודות במרחב k',
              desc: 'המצבים של חלקיק בקופסה הם נקודות בשמינית כדור. ספירה מדויקת מול האינטגרל, בממד אחד, שניים ושלושה.',
            },
            {
              file: 'lecture-05/fermi-gas.html',
              title: 'גז פרמי: האלקטרונים ממלאים את הרמות',
              desc: 'ים פרמי שמתרכך עם הטמפרטורה, הפוטנציאל הכימי, והאנרגיה והלחץ שנשארים גם ב־T = 0.',
            },
            {
              file: 'lecture-05/metal-heat.html',
              title: 'קיבול החום של מתכת: רק האלקטרונים שליד אנרגיית פרמי',
              desc: 'רק אלקטרונים ברוחב kT סביב אנרגיית פרמי מתעוררים, ולכן C_V לינארי ב־T. מדידת γ מתוך C_V/T מול T².',
            },
            {
              file: 'lecture-05/relativistic-fermi.html',
              title: 'דוגמה: גז אלקטרונים יחסותי וננס לבן',
              desc: 'הלחץ של גז מנוון עובר מ־n^(5/3) ל־n^(4/3), ולכן לננס לבן יש מסה מרבית.',
            },
            {
              file: 'lecture-05/bec.html',
              title: 'עיבוי בוז־איינשטיין: לאן נעלמו החלקיקים',
              desc: 'מקררים בוזונים במספר קבוע. הפוטנציאל הכימי מגיע לאפס, והחלקיקים העודפים נופלים למצב היסוד.',
            },
            {
              file: 'lecture-05/bose-thermo.html',
              title: 'התרמודינמיקה של העיבוי: קיבול החום והלחץ',
              desc: 'השפיץ בקיבול החום של גז בוזונים, ואיזותרמות שבהן הלחץ מפסיק לעלות, כמו בחנקן שמתעבה.',
            },
            {
              file: 'lecture-05/joule-thomson.html',
              title: 'דוגמה: תיקונים קוונטיים ומקדם ג׳ול־תומפסון',
              desc: 'גם בלי כוחות, גז בוזונים מתקרר בהתפשטות דרך פקק נקבובי וגז פרמיונים מתחמם.',
            },
            {
              file: 'lecture-05/two-particles.html',
              title: 'דוגמה: שני חלקיקים בשלוש רמות',
              desc: 'כל המצבים של שני חלקיקים ברמות 0, ε, 3ε, פונקציית החלוקה והאנרגיה בשלוש הספירות.',
            },
          ],
        },
      ],
    },
    {
      slug: 'em', title: 'אלקטרומגנטיות אנליטית', number: '20589', dir: 'rtl',
      groups: [
        {
          id: 'lecture-03', title: 'הרצאה 3: מגנטוסטטיקה',
          sims: [
            {
              file: 'lecture-03/cube.html',
              title: 'קובייה מוליכה: חוק ביו־סבר על הציר',
              desc: 'השדה של קובייה שזורם בה זרם אחיד, על הציר ובמרחב. מתי היא נראית כמו אלמנט זרם?',
            },
            {
              file: 'lecture-03/rotating-shell.html',
              title: 'קליפה כדורית טעונה מסתובבת: הפוטנציאל הווקטורי על הציר',
              desc: 'קליפה טעונה המסתובבת סביב ציר נטוי. הפוטנציאל הווקטורי על ציר z, מול אינטגרציה ישירה.',
            },
            {
              file: 'lecture-03/spinning-shell.html',
              title: 'קליפה כדורית מסתובבת סביב z: הפוטנציאל הווקטורי והשדה',
              desc: 'הפוטנציאל הווקטורי בכל נקודה, השדה האחיד בפנים ושדה הדיפול בחוץ.',
            },
            {
              file: 'lecture-03/boundary.html',
              title: 'תנאי שפה של שדות מגנטיים',
              desc: 'המשטח מההרצאה בתלת־ממד וזכוכית מגדלת על הקליפה המסתובבת: הרכיב הניצב רציף והמקביל קופץ ב־μ₀K, עם קופסת גאוס ולולאת אמפר שמכווצים.',
            },
            {
              file: 'lecture-03/legendre.html',
              title: "הפיתוח של 1/|r−r′| בפולינומי לז'נדר",
              desc: "מטען שהוזז מהראשית: כל איבר בטור הוא מולטיפול, הטור מתכנס רק מחוץ למעגל r = r′, והאיסוף של טור טיילור לפולינומי לז'נדר. ומתג לפוטנציאל החשמלי של מטען ולפוטנציאל המגנטי של לולאת זרם.",
            },
            {
              file: 'lecture-03/square-loop.html',
              title: 'לולאת זרם ריבועית: שדה מדויק מול קירוב הדיפול',
              desc: 'השדה המגנטי על ציר הלולאה וקווי השדה סביבה. מתי השדה של הלולאה נראה כמו שדה של דיפול מגנטי?',
            },
            {
              file: 'lecture-03/rotating-ball.html',
              title: 'כדור מלא טעון מסתובב: מומנט הדיפול המגנטי',
              desc: 'פורסים את הכדור לטבעות ובונים אותו פרוסה אחר פרוסה, עד m = ωQR²/5. ובנוסף: קווי השדה של הכדור.',
            },
            {
              file: 'lecture-03/field-lines.html',
              title: 'קווי שדה מגנטי כמערכת המילטונית',
              desc: 'קו שדה הוא מסלול במרחב הפאזה, והגובה z הוא הזמן. אוסצילטור, מטוטלת, ומטוטלת עם הפרעה שיוצרת קווי שדה כאוטיים.',
            },
          ],
        },
        {
          id: 'lecture-04', title: 'הרצאה 4: חומרים מגנטיים',
          sims: [
            {
              file: 'lecture-04/bound-currents.html',
              title: 'הזרמים הכלואים: לולאות קטנות שמתבטלות',
              desc: 'חומר שבנוי מלולאות זרם זעירות. כשהמגנטיזציה אחידה נשאר רק זרם בשפה, K_b = M × n̂; כשהיא משתנה נשאר גם זרם בפנים, J_b = ∇ × M.',
            },
            {
              file: 'lecture-04/magnetized-sphere.html',
              title: 'דוגמה 1: כדור עם מגנטיזציה אחידה',
              desc: 'הזרם הכלוא הוא של קליפה מסתובבת, ולכן B = ⅔μ₀M בפנים. ובנוסף: H הפוך ל־M בתוך הכדור, והמטען המגנטי על השפה.',
            },
            {
              file: 'lecture-04/bar-magnet.html',
              title: 'דוגמה 2: מגנט מוט',
              desc: 'גליל עם מגנטיזציה אחידה: סולנואיד סופי של זרם כלוא, או שני דיסקים של מטען מגנטי. קווי B סגורים, וקווי H יוצאים מהקצה העליון; ממוט ארוך עד דיסקה דקה.',
            },
            {
              file: 'lecture-04/solenoid-material.html',
              title: 'דוגמה 3: סולנואיד מלא בחומר',
              desc: 'H = nI לא תלוי בחומר, B = μ₀(1+χ_m)nI כן. הזרם הכלוא χ_m nI מחזק או מחליש את הזרם החופשי; חומרים אמיתיים מדיאמגנטים עד פרומגנטים.',
            },
            {
              file: 'lecture-04/linear-sphere.html',
              title: 'כדור מחומר לינארי בשדה אחיד',
              desc: 'קווי השדה נמשכים לתוך כדור פראמגנטי ונדחים מכדור דיאמגנטי. ובנוסף: קליפה עבה ממגנת את החלל שבתוכה.',
            },
          ],
        },
        {
          id: 'lecture-05', title: 'הרצאה 5: אור, יחסות וקרינה',
          sims: [
            {
              file: 'lecture-05/solenoid-quasistatic.html',
              title: 'דוגמה 1: סולנואיד עם זרם משתנה',
              desc: 'הקירוב הקוואזיסטטי מול הפתרון המדויק: השדה המגנטי, השדה המושרה ווקטור פויינטינג שמכניס את האנרגיה.',
            },
            {
              file: 'lecture-05/plane-wave.html',
              title: 'גל מישורי: השדות, הקיטוב והאנרגיה',
              desc: 'E, B ו־k ניצבים זה לזה בתלת־ממד. קיטוב קווי, מעגלי ואליפטי, ווקטור פויינטינג.',
            },
            {
              file: 'lecture-05/fresnel.html',
              title: 'מעבר בין תווכים: סנל ופרנל',
              desc: 'קרן שפוגעת בגבול בין שני חומרים: החזרה, שבירה, זווית ברוסטר והחזרה מלאה, בקיטוב TE ו־TM.',
            },
            {
              file: 'lecture-05/conductor.html',
              title: 'דוגמה: גל שפוגע במוליך אידאלי',
              desc: 'הגל הפוגע, המוחזר והסכום שלהם, והמטען והזרם שרצים על פני המוליך.',
            },
            {
              file: 'lecture-05/moving-wire.html',
              title: 'תרגיל: תיל טעון נע',
              desc: 'אותו תיל במערכת המנוחה ובמעבדה: התקצרות לורנץ, הפוטנציאלים, והשדה המגנטי שנולד מהמעבר.',
            },
            {
              file: 'lecture-05/moving-charge.html',
              title: 'תרגיל: מטען שנע במהירות קבועה',
              desc: 'השדה של המטען נמעך אל המישור הניצב לתנועה, והכוח על מטען נח הופך לדחיפה קצרה.',
            },
            {
              file: 'lecture-05/relativistic-particle.html',
              title: 'חלקיק יחסותי בשדה חשמלי ומגנטי',
              desc: 'המסלול היחסותי מול ניוטון: האצה בשדה חשמלי, מעגל בשדה מגנטי וסחיפה בשדות ניצבים.',
            },
            {
              file: 'lecture-05/switched-wire.html',
              title: 'תרגיל: תיל שהזרם בו נדלק',
              desc: 'הזרם I = αt מתחיל ברגע אחד, והשדות מתפשטים במהירות האור. איזה חלק של התיל רואה כל נקודה?',
            },
            {
              file: 'lecture-05/lienard-wiechert.html',
              title: 'תרגיל: ליינר־ויכרט, מטען מואץ',
              desc: 'מטען על מעגל, בתנודה או בעצירה: קווי השדה, הזמן המאוחר, שדה המהירות ושדה הקרינה.',
            },
            {
              file: 'lecture-05/oscillating-dipole.html',
              title: 'דוגמה: קרינה של דיפול מתנודד',
              desc: 'קווי השדה ניתקים מהדיפול והופכים לגל. הפילוג sin²θ, נוסחת לרמור והתלות בתדירות בחזקת 4.',
            },
          ],
        },
      ],
    },
    {
      slug: 'qm2', title: 'Quantum Mechanics II', number: '', dir: 'ltr',
      groups: [
        {
          id: 'lecture-03', title: 'The fine structure, the variational principle and the WKB approximation',
          sims: [
            {
              file: 'lecture-03/fine-structure.html',
              title: 'Fine structure of hydrogen',
              desc: 'The level n in three steps: Bohr, the relativistic correction, spin–orbit and Darwin. The energy depends on j only; first order against Dirac’s exact energies for hydrogen-like ions.',
            },
            {
              file: 'lecture-03/hyperfine.html',
              title: 'Hyperfine splitting and positronium',
              desc: 'Example 5: the four spin states of the ground state split into a triplet and a singlet; the 4×4 matrix in the product basis and in the total-spin basis. Hydrogen (21 cm) and positronium; extra: a magnetic field (Breit–Rabi).',
            },
            {
              file: 'lecture-03/two-fermions.html',
              title: 'Two fermions in an oscillator',
              desc: 'Example 6: the wave function Ψ(x₁, x₂) of two identical spin-½ fermions, symmetric or antisymmetric under exchange; the spin interaction A S₁·S₂ splits the first excited level 3 + 1.',
            },
            {
              file: 'lecture-03/variational.html',
              title: 'The variational principle',
              desc: 'Examples 1–3 of the variational principle: ⟨H⟩ of a trial function against its parameter, always above the exact ground state; the proof drawn as the trial function’s weights on the eigenstates.',
            },
            {
              file: 'lecture-03/helium.html',
              title: 'Helium: the screened charge',
              desc: 'The variational ground state of helium and helium-like ions with an effective charge Z: kinetic, attraction and repulsion; the charge an electron sees, screened by the other one.',
            },
            {
              file: 'lecture-03/ritz.html',
              title: 'More parameters: the Ritz method',
              desc: 'A trial function made of N basis functions: the bounds on the ground and excited states fall towards the exact energies as N grows, never below them.',
            },
            {
              file: 'lecture-03/wkb-states.html',
              title: 'WKB energies and wave functions',
              desc: 'Example 7 and the three quantization conditions (no walls, one wall, two walls): WKB energies and wave functions against the exact ones, for the oscillator and other potentials.',
            },
            {
              file: 'lecture-03/tunneling.html',
              title: 'Tunneling through a parabolic barrier',
              desc: 'Example 8: the WKB transmission e^(−2γ) against the exact transmission of the barrier V₀(1 − x²/a²), with the wave going through.',
            },
          ],
        },
      ],
    },
  ],
};
