import test from "node:test";
import assert from "node:assert/strict";
import {
  createStudentSchema,
  updateStudentSchema,
} from "../src/validators/studentValidator.js";

const validStudent = {
  admissionNumber: "st-204",
  firstName: "Avery",
  lastName: "Morgan",
  grade: "Grade 8",
  gender: "prefer_not_to_say",
};

test("accepts student fields using the persisted schema names", () => {
  const result = createStudentSchema.safeParse(validStudent);

  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.admissionNumber, "ST-204");
    assert.equal(result.data.grade, "Grade 8");
  }
});

test("accepts blank optional email, gender, and date fields", () => {
  const result = createStudentSchema.safeParse({
    ...validStudent,
    email: "",
    gender: "",
    dateOfBirth: "",
  });

  assert.equal(result.success, true);
  if (result.success) {
    assert.equal(result.data.email, undefined);
    assert.equal(result.data.gender, undefined);
    assert.equal(result.data.dateOfBirth, undefined);
  }
});

test("rejects frontend field names and invalid gender casing", () => {
  const result = createStudentSchema.safeParse({
    ...validStudent,
    className: "Grade 8",
    gender: "Female",
  });

  assert.equal(result.success, false);
});

test("rejects future dates of birth and malformed optional email", () => {
  const future = new Date();
  future.setDate(future.getDate() + 2);

  assert.equal(
    createStudentSchema.safeParse({
      ...validStudent,
      dateOfBirth: future.toISOString(),
    }).success,
    false,
  );
  assert.equal(
    createStudentSchema.safeParse({
      ...validStudent,
      email: "not-an-email",
    }).success,
    false,
  );
});

test("rejects empty student updates", () => {
  assert.equal(updateStudentSchema.safeParse({}).success, false);
});
