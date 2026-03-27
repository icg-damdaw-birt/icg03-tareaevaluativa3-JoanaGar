const request = require("supertest");
const app = require("../server");
const prisma = require("../lib/prisma");

jest.mock("../middleware/authMiddleware", () => (req, res, next) => {
  req.user = { userId: "user1" };
  next();
});


jest.mock("../lib/prisma", () => ({
    movie: {
        findFirst: jest.fn(),
        update: jest.fn(),
    },
}));

describe("PATCH /api/movies/:id/favorite", () => {
    it("invierte isFavorite correctamente", async () => {
        const fakeMovie = {
        id: "abc123",
        title: "Matrix",
        director: "Wachowski",
        year: 1999,
        isFavorite: false,
        ownerId: "user1",
        };

        prisma.movie.findFirst.mockResolvedValue(fakeMovie);
        prisma.movie.update.mockResolvedValue({ ...fakeMovie, isFavorite: true });

        const res = await request(app)
        .patch("/api/movies/abc123/favorite")
        .set("Authorization", "Bearer faketoken");

        expect(res.status).toBe(200);
        expect(res.body.isFavorite).toBe(true);
    });

    it("devuelve 404 si la película no existe o no pertenece al usuario", async () => {
        prisma.movie.findFirst.mockResolvedValue(null);

        const res = await request(app)
        .patch("/api/movies/xyz/favorite")
        .set("Authorization", "Bearer faketoken");

        expect(res.status).toBe(404);
    });
});
