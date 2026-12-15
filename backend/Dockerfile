FROM golang:1.25-alpine AS build
WORKDIR /src
COPY . .
RUN go test ./... && CGO_ENABLED=0 go build -o /api ./cmd/api

FROM alpine:3.22
COPY --from=build /api /api
USER nobody
ENTRYPOINT ["/api"]