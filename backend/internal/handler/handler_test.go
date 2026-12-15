package handler

import (
	"net/http/httptest"
	"strings"
	"testing"
)

func TestAPI(t *testing.T) {
	const url = "/api/v1/calculate"
	tests := []struct {
		method, url, body string
		status            int
		want              string
	}{
		{"GET", "/health", "", 200, `{"status":"ok"}`},
		{"POST", url, `{"operation":"add","a":10,"b":5}`, 200, `{"operation":"add","a":10,"b":5,"result":15}`},
		{"POST", url, `{"operation":"sqrt","a":25}`, 200, `{"operation":"sqrt","a":25,"result":5}`},
		{"POST", url, `{`, 400, "INVALID_JSON"},
		{"POST", url, `{"operation":"add","a":1,"b":2}{}`, 400, "INVALID_JSON"},
		{"POST", url, `{"operation":"add","a":"1","b":2}`, 400, "INVALID_NUMBER"},
		{"POST", url, `{"operation":"add","a":1e999,"b":2}`, 400, "INVALID_NUMBER"},
		{"POST", url, `{"operation":"mod","a":1,"b":2}`, 400, "UNSUPPORTED_OPERATION"},
		{"POST", url, `{"operation":"add","a":1}`, 400, "MISSING_OPERAND"},
		{"POST", url, `{"operation":"divide","a":1,"b":0}`, 422, "DIVISION_BY_ZERO"},
		{"POST", url, `{"operation":"sqrt","a":-4}`, 422, "NEGATIVE_SQUARE_ROOT"},
		{"POST", url, `{"operation":"power","a":10,"b":400}`, 422, "RESULT_NOT_FINITE"},
	}
	h := New()
	for _, tc := range tests {
		w := httptest.NewRecorder()
		h.ServeHTTP(w, httptest.NewRequest(tc.method, tc.url, strings.NewReader(tc.body)))
		if w.Code != tc.status || !strings.Contains(w.Body.String(), tc.want) {
			t.Errorf("%s: got %d %s", tc.body, w.Code, w.Body)
		}
	}
}
