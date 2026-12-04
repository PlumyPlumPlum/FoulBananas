export interface Movie {
    id: number;
    title: string;
    director: string;
    releaseDate: string;
    posterUrl: string | null;
    runtimeMinutes: number;
    genreId: number;
    genre: string;
    audienceRatingId: number;
    contentRating: string;
    audienceScore: number | null;
    publishedReviewCount: number;
    averageCriticRating: number | null;
}

export interface MovieResponse {
    page: number;
    pageSize: number;
    totalCount: number;
    totalPages: number;
    movies: Movie[];
}

export interface CriticReview {
    id: number;
    reviewerName: string | null;
    rating: number;
    description: string;
    publishedDate: string | null;
}

export interface MovieDetail extends Movie {
    synopsis: string;
    reviews: CriticReview[];
}