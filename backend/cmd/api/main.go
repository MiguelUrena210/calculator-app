package main

import (
	"cmp"
	"log"
	"net/http"
	"os"
	"time"

	"calculator/internal/handler"
	"calculator/internal/middleware"
)

func main() {
	app := handler.New()
	if dir := os.Getenv("STATIC_DIR"); dir != "" { // serve the built frontend too
		root := http.NewServeMux()
		root.Handle("/api/", app)
		root.Handle("/health", app)
		root.Handle("/", http.FileServer(http.Dir(dir)))
		app = root
	}
	server := &http.Server{
		Addr:         ":" + cmp.Or(os.Getenv("PORT"), "8080"),
		Handler:      middleware.Wrap(app, cmp.Or(os.Getenv("ALLOWED_ORIGIN"), "http://localhost:5173")),
		ReadTimeout:  5 * time.Second,
		WriteTimeout: 10 * time.Second,
	}
	log.Printf("listening on %s", server.Addr)
	log.Fatal(server.ListenAndServe())
}
