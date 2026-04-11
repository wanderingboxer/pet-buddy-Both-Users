// Augment Express types so req.params values are `string` and
// req.query values are `string | undefined`, matching actual runtime behaviour.
// @types/express v5 widened these to `string | string[]` which breaks
// all Prisma where-clause assignments throughout the route files.

declare module 'express-serve-static-core' {
    interface ParamsDictionary {
        [key: string]: string;
    }
    interface Query {
        [key: string]: string | undefined;
    }
}

export {};
