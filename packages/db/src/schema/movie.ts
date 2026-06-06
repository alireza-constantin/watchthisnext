import {
    boolean,
    index,
    integer,
    jsonb,
    numeric,
    pgEnum,
    pgTable,
    text,
    timestamp,
    uniqueIndex,
} from "drizzle-orm/pg-core";
import { user } from "./auth";

export const movieRatingTypeEnum = pgEnum("movie_rating_type", ["like", "dislike", "not_watched"]);

export const ratingSourceEnum = pgEnum("rating_source", ["onboarding", "recommendation"]);

export const recommendationGenerationStatusEnum = pgEnum("recommendation_generation_status", [
    "queued",
    "processing",
    "completed",
    "failed",
]);

export const recommendationGenerationStepEnum = pgEnum("recommendation_generation_step", [
    "building_profile",
    "generating_recommendations",
    "completed",
]);

export const recommendationStatusEnum = pgEnum("recommendation_status", [
    "recommended",
    "saved",
    "dismissed",
    "watched",
]);

export const movie = pgTable(
    "movie",
    {
        tmdbMovieId: integer("tmdb_movie_id").primaryKey(),

        title: text("title").notNull(),

        originalTitle: text("original_title"),

        overview: text("overview"),

        posterPath: text("poster_path"),

        backdropPath: text("backdrop_path"),

        releaseDate: text("release_date"),

        popularity: integer("popularity"),

        voteAverage: numeric("vote_average", {
            precision: 3,
            scale: 1,
        }),

        tmdbPayload: jsonb("tmdb_payload").notNull(),

        createdAt: timestamp("created_at").defaultNow().notNull(),

        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (table) => [index("movie_popularity_idx").on(table.popularity)],
);

export const userProfile = pgTable("user_profile", {
    userId: text("user_id")
        .primaryKey()
        .references(() => user.id, { onDelete: "cascade" }),

    onboardingCompleted: boolean("onboarding_completed").default(false).notNull(),

    ratingsCount: integer("ratings_count").default(0).notNull(),

    createdAt: timestamp("created_at").defaultNow().notNull(),

    updatedAt: timestamp("updated_at")
        .defaultNow()
        .$onUpdate(() => new Date())
        .notNull(),
});

export const movieRating = pgTable(
    "movie_rating",
    {
        id: text("id").primaryKey(),

        userId: text("user_id")
            .notNull()
            .references(() => user.id, {
                onDelete: "cascade",
            }),

        tmdbMovieId: integer("tmdb_movie_id")
            .notNull()
            .references(() => movie.tmdbMovieId),

        rating: movieRatingTypeEnum("rating").notNull(),

        source: ratingSourceEnum("source").notNull(),

        createdAt: timestamp("created_at").defaultNow().notNull(),

        updatedAt: timestamp("updated_at")
            .defaultNow()
            .$onUpdate(() => new Date())
            .notNull(),
    },
    (table) => [
        uniqueIndex("movie_rating_user_movie_unique").on(table.userId, table.tmdbMovieId),

        index("movie_rating_user_idx").on(table.userId),

        index("movie_rating_movie_idx").on(table.tmdbMovieId),
    ],
);

export const tasteProfile = pgTable(
    "taste_profile",
    {
        id: text("id").primaryKey(),

        userId: text("user_id")
            .notNull()
            .references(() => user.id, {
                onDelete: "cascade",
            }),

        version: integer("version").notNull(),

        title: text("title").notNull(),

        summary: text("summary").notNull(),

        profileJson: jsonb("profile_json").notNull(),

        userPrompt: text("user_prompt"),

        ratingsSnapshot: integer("ratings_snapshot").notNull(),

        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (table) => [index("taste_profile_user_idx").on(table.userId)],
);

export const recommendationGeneration = pgTable(
    "recommendation_generation",
    {
        id: text("id").primaryKey(),

        userId: text("user_id")
            .notNull()
            .references(() => user.id, {
                onDelete: "cascade",
            }),

        tasteProfileId: text("taste_profile_id").references(() => tasteProfile.id),

        status: recommendationGenerationStatusEnum("status").notNull(),

        step: recommendationGenerationStepEnum("step"),

        ratingsSnapshot: integer("ratings_snapshot").notNull(),

        error: text("error"),

        startedAt: timestamp("started_at"),

        completedAt: timestamp("completed_at"),

        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (table) => [index("recommendation_generation_user_idx").on(table.userId)],
);

export const recommendation = pgTable(
    "recommendation",
    {
        id: text("id").primaryKey(),

        generationId: text("generation_id")
            .notNull()
            .references(() => recommendationGeneration.id, {
                onDelete: "cascade",
            }),

        userId: text("user_id")
            .notNull()
            .references(() => user.id, {
                onDelete: "cascade",
            }),

        tmdbMovieId: integer("tmdb_movie_id")
            .notNull()
            .references(() => movie.tmdbMovieId),

        rank: integer("rank").notNull(),

        reason: text("reason").notNull(),

        status: recommendationStatusEnum("status").default("recommended").notNull(),

        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (table) => [
        uniqueIndex("recommendation_generation_rank_unique").on(table.generationId, table.rank),

        index("recommendation_user_idx").on(table.userId),

        index("recommendation_generation_idx").on(table.generationId),
    ],
);

export const watchlist = pgTable(
    "watchlist",
    {
        id: text("id").primaryKey(),

        userId: text("user_id")
            .notNull()
            .references(() => user.id, {
                onDelete: "cascade",
            }),

        tmdbMovieId: integer("tmdb_movie_id")
            .notNull()
            .references(() => movie.tmdbMovieId),

        createdAt: timestamp("created_at").defaultNow().notNull(),
    },
    (table) => [
        uniqueIndex("watchlist_user_movie_unique").on(table.userId, table.tmdbMovieId),

        index("watchlist_user_idx").on(table.userId),
    ],
);
