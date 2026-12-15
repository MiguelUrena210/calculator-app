// Package handler translates HTTP requests into calculator calls.
package handler

import (
	"encoding/json"
	"errors"
	"io"
	"net/http"

	"calculator/internal/calculator"
)

type request struct {
	Operation string   `json:"operation"`
	A         *float64 `json:"a"` // pointers distinguish missing from zero
	B         *float64 `json:"b"`
}

type response struct {
	Operation string   `json:"operation"`
	A         float64  `json:"a"`
	B         *float64 `json:"b,omitempty"`
	Result    float64  `json:"result"`
}

func New() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, _ *http.Request) {
		writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
	})
	mux.HandleFunc("POST /api/v1/calculate", calculate)
	return mux
}

func calculate(w http.ResponseWriter, r *http.Request) {
	var req request
	dec := json.NewDecoder(http.MaxBytesReader(w, r.Body, 4096))
	dec.DisallowUnknownFields()
	if err := dec.Decode(&req); err != nil {
		var typeErr *json.UnmarshalTypeError
		if errors.As(err, &typeErr) && (typeErr.Field == "a" || typeErr.Field == "b") {
			writeError(w, 400, "INVALID_NUMBER", "Operands must be finite numbers.")
			return
		}
		writeError(w, 400, "INVALID_JSON", "Request body must be a valid JSON object.")
		return
	}
	if dec.Decode(&struct{}{}) != io.EOF {
		writeError(w, 400, "INVALID_JSON", "Request body must contain a single JSON object.")
		return
	}
	if !calculator.Supported(req.Operation) {
		writeError(w, 400, "UNSUPPORTED_OPERATION", "Operation is not supported.")
		return
	}
	unary := calculator.IsUnary(req.Operation)
	if req.A == nil || (!unary && req.B == nil) {
		writeError(w, 400, "MISSING_OPERAND", "A required operand is missing.")
		return
	}
	var b float64
	if unary {
		req.B = nil
	} else {
		b = *req.B
	}

	result, err := calculator.Calculate(req.Operation, *req.A, b)
	switch {
	case err == nil:
		writeJSON(w, 200, response{req.Operation, *req.A, req.B, result})
	case errors.Is(err, calculator.ErrDivisionByZero):
		writeError(w, 422, "DIVISION_BY_ZERO", "Division by zero is not allowed.")
	case errors.Is(err, calculator.ErrNegativeRoot):
		writeError(w, 422, "NEGATIVE_SQUARE_ROOT", "Square root of a negative number is not allowed.")
	case errors.Is(err, calculator.ErrNotFinite):
		writeError(w, 422, "RESULT_NOT_FINITE", "The result is undefined or too large.")
	default:
		writeError(w, 500, "INTERNAL_ERROR", "An unexpected error occurred.")
	}
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body) // client disconnects are not actionable
}

func writeError(w http.ResponseWriter, status int, code, message string) {
	writeJSON(w, status, map[string]any{"error": map[string]string{"code": code, "message": message}})
}
