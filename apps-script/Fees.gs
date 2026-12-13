/* Westwood Chinese School registration fee calculator.
 *
 * Used in two places that must agree:
 *   - the registration form in the browser (src/assets/js/register.js)
 *   - the Google Apps Script that records registrations (apps-script/Fees.gs)
 * apps-script/Fees.gs must be an exact copy of this file; `npm run check`
 * fails if they differ.
 *
 * Plain ES5-style JavaScript so it runs in both places without a build step.
 */
var WCSFees = (function () {
  "use strict";

  function indexOptions(catalog) {
    var map = {};
    for (var i = 0; i < catalog.options.length; i++) map[catalog.options[i].id] = catalog.options[i];
    return map;
  }

  function fullName(s) {
    return ((s.firstName || "") + " " + (s.lastName || "")).trim();
  }

  // Returns the class ids a student picked, in form order, without blanks.
  function picks(student) {
    var ids = [student.language, student.activity1, student.activity2, student.dance];
    var out = [];
    for (var i = 0; i < ids.length; i++) if (ids[i]) out.push(ids[i]);
    return out;
  }

  /**
   * @param catalog  { options: [...], fees: {...} } as published in /assets/registration-data.json
   * @param reg      { students: [{ firstName, lastName, language, activity1, activity2, dance }] }
   * @param today    "YYYY-MM-DD" (the date the quote is for)
   * @returns quote with per-student lines, totals and any problems found
   */
  function quote(catalog, reg, today) {
    var opts = indexOptions(catalog);
    var fees = catalog.fees;
    var problems = [];
    var students = [];
    var anyChildClass = false;
    var anyClass = false;

    var list = reg.students || [];
    for (var i = 0; i < list.length; i++) {
      var s = list[i];
      var ids = picks(s);
      var lines = [];
      var tuition = 0;
      var teacherPaid = 0;
      var seenSlots = {};
      var name = fullName(s) || "Student " + (i + 1);

      for (var j = 0; j < ids.length; j++) {
        var o = opts[ids[j]];
        if (!o) { problems.push(name + ": unknown class “" + ids[j] + "”."); continue; }
        if (seenSlots[o.slot]) {
          problems.push(name + ": " + o.name + " and " + seenSlots[o.slot] + " meet at the same time.");
        }
        seenSlots[o.slot] = o.name + (o.level ? " (" + o.level + ")" : "");
        lines.push({ id: o.id, name: o.name, level: o.level, time: o.time, fee: o.fee, payTo: o.payTo });
        if (o.payTo === "teacher") teacherPaid += o.fee; else tuition += o.fee;
        anyClass = true;
        if (!o.adultsOnly) anyChildClass = true;
      }
      if (ids.length === 0) problems.push(name + ": choose at least one class.");
      students.push({ name: name, lines: lines, tuition: tuition, teacherPaid: teacherPaid });
    }

    // Family discount: 10% off the third-highest tuition, 20% off the fourth and beyond,
    // so the discount always applies to the students with the lowest tuition.
    var amounts = [];
    for (var k = 0; k < students.length; k++) if (students[k].tuition > 0) amounts.push(students[k].tuition);
    amounts.sort(function (a, b) { return b - a; });
    var discount = 0;
    for (var d = 2; d < amounts.length; d++) {
      discount += amounts[d] * (d === 2 ? fees.thirdStudentDiscount : fees.fourthStudentDiscount) / 100;
    }
    discount = Math.floor(discount);

    var tuitionTotal = 0;
    var teacherTotal = 0;
    for (var m = 0; m < students.length; m++) {
      tuitionTotal += students[m].tuition;
      teacherTotal += students[m].teacherPaid;
    }

    // Parent duty fee is charged per family, unless only adult classes were chosen.
    var parentDuty = anyClass && anyChildClass ? fees.parentDuty : 0;
    // Registration fee is waived when everything is paid by the early deadline.
    var early = today <= fees.earlyDeadline;
    var registrationFee = anyClass && !early ? fees.registration : 0;

    return {
      students: students,
      tuition: tuitionTotal,
      discount: discount,
      parentDuty: parentDuty,
      registrationFee: registrationFee,
      registrationFeeWaivable: anyClass && early,
      total: tuitionTotal - discount + parentDuty + registrationFee,
      // Dance is paid directly to the dance teacher, not included in total.
      payTeacher: teacherTotal,
      problems: problems,
    };
  }

  return { quote: quote };
})();

if (typeof module !== "undefined" && module.exports) module.exports = WCSFees;
