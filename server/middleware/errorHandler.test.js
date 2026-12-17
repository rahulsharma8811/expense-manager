const errorHandler = require("./errorHandler");

const createResponse = () => {
  const res = {
    headersSent: false,
    status: jest.fn().mockReturnThis(),
    json: jest.fn().mockReturnThis(),
  };
  return res;
};

describe("errorHandler", () => {
  test.each([
    ["ValidationError", 400],
    ["CastError", 400],
    ["DatabaseError", 500],
  ])("returns the expected status for a %s", (name, status) => {
    const res = createResponse();

    errorHandler({ name, message: "Request failed" }, {}, res, jest.fn());

    expect(res.status).toHaveBeenCalledWith(status);
    expect(res.json).toHaveBeenCalledWith({ message: "Request failed" });
  });

  test("forwards errors when the response has already started", () => {
    const res = createResponse();
    res.headersSent = true;
    const next = jest.fn();
    const error = new Error("Response already sent");

    errorHandler(error, {}, res, next);

    expect(next).toHaveBeenCalledWith(error);
    expect(res.status).not.toHaveBeenCalled();
  });
});
