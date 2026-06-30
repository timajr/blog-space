const { normalizePostInput, validateAuthInput, validateVerificationInput } = require("../src/utils/validation");

describe("validateAuthInput", () => {
  test("accepts valid registration data", () => {
    const errors = validateAuthInput(
      {
        name: "Temirlan",
        email: "temirlan@example.com",
        password: "password123"
      },
      true
    );

    expect(errors).toEqual([]);
  });

  test("rejects invalid registration data", () => {
    const errors = validateAuthInput(
      {
        name: "T",
        email: "bad-email",
        password: "123"
      },
      true
    );

    expect(errors).toContain("Name must be at least 2 characters.");
    expect(errors).toContain("Enter a valid email.");
    expect(errors).toContain("Password must be at least 8 characters.");
  });
});

describe("validateVerificationInput", () => {
  test("accepts a valid email and 6-digit code", () => {
    const errors = validateVerificationInput({
      email: "user@example.com",
      code: "123456"
    });

    expect(errors).toEqual([]);
  });

  test("rejects an invalid code", () => {
    const errors = validateVerificationInput({
      email: "user@example.com",
      code: "abc"
    });

    expect(errors).toContain("Enter the 6-digit verification code.");
  });
});

describe("normalizePostInput", () => {
  test("normalizes tags and accepts valid post data", () => {
    const input = normalizePostInput({
      title: "A useful blog post",
      excerpt: "This is a useful excerpt.",
      content: "This is a longer blog post body with enough text to pass validation.",
      tags: " node, express, postgres "
    });

    expect(input.errors).toEqual([]);
    expect(input.tags).toEqual(["node", "express", "postgres"]);
  });

  test("rejects short post data", () => {
    const input = normalizePostInput({
      title: "Bad",
      excerpt: "Too short",
      content: "Short",
      tags: ""
    });

    expect(input.errors).toContain("Title must be at least 4 characters.");
    expect(input.errors).toContain("Excerpt must be at least 12 characters.");
    expect(input.errors).toContain("Content must be at least 30 characters.");
  });
});
