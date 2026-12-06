/* The one list of courses and simulations. The home page and every course page are built from it.
   Adding a simulation = its HTML file + one entry in "sims" below.
   file: path from the course folder. A script (not JSON) so pages also work from disk (file://). */
window.CATALOG = {
  courses: [
    {
      slug: 'em', title: 'אלקטרומגנטיות אנליטית', number: '20589', dir: 'rtl',
      groups: [
        {
          id: 'lecture-03', title: 'הרצאה 3: מגנטוסטטיקה',
          sims: [
            {
              file: 'lecture-03/square-loop.html',
              title: 'לולאת זרם ריבועית: שדה מדויק מול קירוב הדיפול',
              desc: 'השדה המגנטי על ציר הלולאה וקווי השדה סביבה. מתי השדה של הלולאה נראה כמו שדה של דיפול מגנטי?',
            },
          ],
        },
      ],
    },
    { slug: 'qm2', title: 'Quantum Mechanics II', number: '', dir: 'ltr', groups: [] },
    { slug: 'stat-mech', title: 'מכניקה סטטיסטית', number: '', dir: 'rtl', groups: [] },
    { slug: 'yesodot', title: 'יסודות הפיסיקה', number: '20125', dir: 'rtl', groups: [] },
  ],
};
