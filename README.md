# Foul Bananas

Foul Bananas is a movie discovery and review website inspired by
Rotten Tomatoes, developed for Web Application Programming at NSCC.

The application retrieves live movie information and published critic
reviews from the existing FoulBananas ASP.NET Core Web API.

## Technology Stack

- React
- TypeScript
- Vite
- Bootstrap
- React Router
- ASP.NET Core Web API
- Entity Framework Core
- Azure SQL Database
- Azure Blob Storage
- Visual Studio 2026

## Check-in 8

- Created a standalone React TypeScript application.
- Installed and configured Bootstrap.
- Implemented React Router using declarative routing.
- Created Home and MovieDetails pages.
- Created reusable Header and Footer components.
- Implemented Foul Bananas branding and custom CSS.
- Configured CORS in the backend API.
- Retrieved live movie data using the Fetch API.
- Displayed movie records dynamically using map().
- Implemented clickable movie links and dynamic route parameters.

## Additional Enhancements

- Strongly typed movie and critic review interfaces.
- Dedicated API service layer.
- Individual movie details retrieval.
- Movie posters and synopses on the details page.
- Average critic ratings and audience scores.
- Published critic reviews and reviewer names.
- Loading and error handling.
- Request cancellation on the movie details page.
- Custom browser title and favicon.

## Running Locally

Start FoulBananasApi from the MoviesAdmin solution
using its HTTPS launch profile.

API: https://localhost:7215/api/movies

Install the frontend dependencies:

    npm install

Start the React development server:

    npm run dev

Website: http://localhost:5173

## Backend Repository

https://github.com/PlumyPlumPlum/MoviesAdmin

## Development Status

Check-in 8 implementation is complete in source.

Further movie catalogue styling, search, filtering,
responsive layouts and visual enhancements are planned
for the final Sprint 4 submission.

## Known Limitations

The Azure SQL serverless database may experience a delay
when resuming after periods of inactivity.

The API uses connection resiliency to help recover from
temporary database connection failures.

## Author

Sean Plumridge
NSCC - IT Programming
