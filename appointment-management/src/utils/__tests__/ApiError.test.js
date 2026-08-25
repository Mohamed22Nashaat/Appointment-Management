'use strict';

const ApiError = require('../ApiError');

describe('ApiError', () => {
  it('builds the correct status codes via the static helpers', () => {
    expect(ApiError.badRequest('bad')).toMatchObject({ statusCode: 400, message: 'bad' });
    expect(ApiError.unauthorized()).toMatchObject({ statusCode: 401 });
    expect(ApiError.forbidden()).toMatchObject({ statusCode: 403 });
    expect(ApiError.notFound()).toMatchObject({ statusCode: 404 });
    expect(ApiError.conflict('dup')).toMatchObject({ statusCode: 409, message: 'dup' });
  });

  it('is an instance of Error', () => {
    expect(ApiError.badRequest('x')).toBeInstanceOf(Error);
  });

  it('carries optional details', () => {
    const err = ApiError.badRequest('invalid', [{ field: 'email' }]);
    expect(err.details).toEqual([{ field: 'email' }]);
  });
});
