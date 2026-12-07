/* The one list of courses and simulations. The home page and the header of every simulation are built from it.
   Order here = order on the home page.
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
              desc: 'שרשרת ספינים בטמפרטורה T: האנטרופיה בין ln 2 לבין הדעיכה 2J/T·e^(−2J/T), והאנטרופיה של קירות התחומים.',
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
              desc: 'זכוכית מגדלת על הקליפה המסתובבת: הרכיב הניצב רציף והמקביל קופץ ב־μ₀K, עם קופסת גאוס ולולאת אמפר שמכווצים.',
            },
            {
              file: 'lecture-03/rotating-ball.html',
              title: 'כדור מלא טעון מסתובב: מומנט הדיפול המגנטי',
              desc: 'פורסים את הכדור לטבעות ובונים אותו פרוסה אחר פרוסה, עד m = ωQR²/5. ובנוסף: קווי השדה של הכדור.',
            },
            {
              file: 'lecture-03/legendre.html',
              title: "הפיתוח של 1/|r−r′| בפולינומי לז'נדר",
              desc: "מטען שהוזז מהראשית: כל איבר בטור הוא מולטיפול, הטור מתכנס רק מחוץ למעגל r = r′, והאיסוף של טור טיילור לפולינומי לז'נדר.",
            },
            {
              file: 'lecture-03/square-loop.html',
              title: 'לולאת זרם ריבועית: שדה מדויק מול קירוב הדיפול',
              desc: 'השדה המגנטי על ציר הלולאה וקווי השדה סביבה. מתי השדה של הלולאה נראה כמו שדה של דיפול מגנטי?',
            },
          ],
        },
      ],
    },
    {
      slug: 'qm2', title: 'Quantum Mechanics II', number: '', dir: 'ltr',
      groups: [
        {
          id: 'lecture-03', title: 'Lecture 3: The real hydrogen atom and WKB',
          sims: [
            {
              file: 'lecture-03/fine-structure.html',
              title: 'Fine structure of hydrogen',
              desc: 'The level n in three steps: Bohr, the relativistic correction, spin–orbit and Darwin. The energy depends on j only; first order against Dirac’s exact energies for hydrogen-like ions.',
            },
          ],
        },
      ],
    },
  ],
};
