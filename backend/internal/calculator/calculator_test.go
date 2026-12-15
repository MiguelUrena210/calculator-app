package calculator

import (
	"errors"
	"math"
	"testing"
)

func TestCalculate(t *testing.T) {
	tests := []struct {
		op         string
		a, b, want float64
		err        error
	}{
		{"add", -2, 5, 3, nil}, {"add", 0.1, 0.2, 0.3, nil},
		{"subtract", 5, 8, -3, nil}, {"multiply", -4, -2.5, 10, nil},
		{"multiply", 7, 0, 0, nil}, {"divide", 9, 2, 4.5, nil},
		{"divide", 1, 0, 0, ErrDivisionByZero}, {"power", 2, 10, 1024, nil},
		{"sqrt", 25, 0, 5, nil}, {"sqrt", 0, 0, 0, nil},
		{"sqrt", -1, 0, 0, ErrNegativeRoot}, {"percentage", 15, 200, 30, nil},
		{"multiply", math.MaxFloat64, 2, 0, ErrNotFinite},
		{"power", -8, 0.5, 0, ErrNotFinite},
		{"add", math.NaN(), 1, 0, ErrNotFinite},
		{"modulo", 1, 1, 0, ErrUnsupported},
	}
	for _, tc := range tests {
		got, err := Calculate(tc.op, tc.a, tc.b)
		if !errors.Is(err, tc.err) || math.Abs(got-tc.want) > 1e-9 {
			t.Errorf("%s(%v,%v) = %v, %v; want %v, %v", tc.op, tc.a, tc.b, got, err, tc.want, tc.err)
		}
	}
}
