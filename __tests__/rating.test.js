const request = require("supertest");

// Mock del middleware de autenticación
jest.mock("../middleware/authMiddleware", () => (req, res, next) => {
  req.user = { userId: "user1" };
  next();
});

const app = require("../server");
const prisma = require("../lib/prisma");

jest.mock("../lib/prisma", () => ({
    movie: {
        findFirst: jest.fn(),
        update: jest.fn(),
    },
    }));

    describe("PATCH /api/movies/:id/rating", () => {
    it("actualiza el rating correctamente", async () => {
        const fakeMovie = {
        id: "abc123",
        title: "Matrix",
        director: "Wachowski",
        year: 1999,
        rating: 0,
        ownerId: "user1",
        };

        prisma.movie.findFirst.mockResolvedValue(fakeMovie);
        prisma.movie.update.mockResolvedValue({ ...fakeMovie, rating: 5 });

        const res = await request(app)
        .patch("/api/movies/abc123/rating")
        .send({ rating: 5 })
        .set("Authorization", "Bearer faketoken");

        expect(res.status).toBe(200);
        expect(res.body.rating).toBe(5);
    });

    it("devuelve 400 si el rating es inválido", async () => {
        const res = await request(app)
        .patch("/api/movies/abc123/rating")
        .send({ rating: 10 })
        .set("Authorization", "Bearer faketoken");

        expect(res.status).toBe(400);
    });

    it("devuelve 404 si la película no existe", async () => {
        prisma.movie.findFirst.mockResolvedValue(null);

        const res = await request(app)
        .patch("/api/movies/xyz/rating")
        .send({ rating: 3 })
        .set("Authorization", "Bearer faketoken");

        expect(res.status).toBe(404);
    });
});
