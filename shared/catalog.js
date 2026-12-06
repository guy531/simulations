/* The one list of courses and simulations. The home page and the header of every simulation are built from it.
   Order here = order on the home page.
   A group is a lecture or a study unit; its page is its simulations, picked from a drop-down list.
   Adding a simulation = its HTML file + one entry in "sims" below (the first one opens when the lecture is opened).
   file: path from the course folder. A script (not JSON) so pages also work from disk (file://). */
window.CATALOG = {
  courses: [
    { slug: 'yesodot', title: 'יסודות הפיסיקה', number: '20125', dir: 'rtl', groups: [] },
    { slug: 'stat-mech', title: 'מכניקה סטטיסטית', number: '', dir: 'rtl', groups: [] },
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
    { slug: 'qm2', title: 'מכניקת קוונטים 2', number: '', dir: 'rtl', groups: [] },
  ],
};
