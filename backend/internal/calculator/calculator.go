// Package calculator holds the arithmetic rules, independent of HTTP.
package calculator

import (
	"errors"
	"math"
)

var (
	ErrUnsupported    = errors.New("unsupported operation")
	ErrDivisionByZero = errors.New("division by zero")
	ErrNegativeRoot   = errors.New("square root of negative number")
	ErrNotFinite      = errors.New("result is not finite")
)

var operations = map[string]func(a, b float64) (float64, error){
	"add":      func(a, b float64) (float64, error) { return a + b, nil },
	"subtract": func(a, b float64) (float64, error) { return a - b, nil },
	"multiply": func(a, b float64) (float64, error) { return a * b, nil },
	"divide": func(a, b float64) (float64, error) {
		if b == 0 {
			return 0, ErrDivisionByZero
		}
		return a / b, nil
	},
	"power": func(a, b float64) (float64, error) { return math.Pow(a, b), nil },
	"sqrt": func(a, _ float64) (float64, error) {
		if a < 0 {
			return 0, ErrNegativeRoot
		}
		return math.Sqrt(a), nil
	},
	"percentage": func(a, b float64) (float64, error) {
		if r := a * b / 100; !math.IsInf(r, 0) {
			return r, nil
		}
		return a / 100 * b, nil // avoids intermediate overflow
	},
}

func Supported(op string) bool { _, ok := operations[op]; return ok }

func IsUnary(op string) bool { return op == "sqrt" }

// Calculate applies op. b is ignored for unary operations.
func Calculate(op string, a, b float64) (float64, error) {
	f, ok := operations[op]
	if !ok {
		return 0, ErrUnsupported
	}
	r, err := f(a, b)
	if err == nil && (math.IsNaN(r) || math.IsInf(r, 0)) {
		return 0, ErrNotFinite
	}
	return r, err
}
