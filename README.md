# Roblox PostgrestREST SDK

A TypeScript client library for [PostgREST](https://postgrest.org/) designed for Roblox games using [roblox-ts](https://roblox-ts.com/).

This SDK allows you to interact with your PostgreSQL database through a PostgREST API within Roblox games, providing a simple and intuitive interface for CRUD operations.

## Installation

Install the package using npm:

```bash
npm install @rbxts/roblox-postgrest
```

## Basic Usage

```typescript
import { PostgrestClient } from "@rbxts/roblox-postgrest";

// Initialize the client with your PostgREST URL and API token
const client = new PostgrestClient("https://your-postgrest-server.com", "your-api-token");

// Query a table from the public schema
const { data, error } = client
  .from("users")
  .select("id, username, email")
  .execute();

if (error) {
  warn(`Error fetching users: ${error}`);
} else {
  print(`Found ${data?.size() || 0} users`);
  // Process the data
}
```

## Features

- **Fully typed**: Written in TypeScript for type safety
- **Query builder**: Intuitive query building with method chaining
- **Filtering**: Comprehensive filter operations (eq, gt, lt, like, etc.)
- **Pagination**: Support for limit/offset and range-based pagination
- **Schema support**: Work with different database schemas

## API Reference

### PostgrestClient

The main client to interact with your PostgREST API.

```typescript
const client = new PostgrestClient(baseUrl: string, token: string);
```

#### Methods

- `auth(token: string)`: Update the authentication token
- `from(tableName: string)`: Query the specified table in the public schema
- `schema(schemaName: string).from(tableName: string)`: Query the specified table in a custom schema
- `rpc(functionName: string)`: Call a PostgreSQL stored procedure (Coming soon)

### QueryBuilder

The builder for constructing database queries with various filters.

#### Selection

- `select(columns: string)`: Select specific columns (default: "*")

#### Filtering

- `eq(column: string, value: unknown)`: Equal to
- `gt(column: string, value: unknown)`: Greater than
- `gte(column: string, value: unknown)`: Greater than or equal to
- `lt(column: string, value: unknown)`: Less than
- `lte(column: string, value: unknown)`: Less than or equal to
- `neq(column: string, value: unknown)`: Not equal to
- `like(column: string, value: unknown)`: LIKE operator (case-sensitive)
- `ilike(column: string, value: unknown)`: ILIKE operator (case-insensitive)
- `in(column: string, values: unknown[])`: IN operator
- `is(column: string, value: undefined | boolean)`: IS operator for null/boolean checks
- `match(values: Record<string, unknown>)`: Match multiple columns
- `not(fn: (f: FilterBuilder) => void)`: Negate a filter
- `or(...fns: ((f: FilterBuilder) => void)[])`: OR multiple filters

#### Full-text Search

- `fts(column: string, query: string, options?: { language?: string })`: Full-text search
- `plfts(column: string, query: string, options?: { language?: string })`: Plain full-text search
- `phfts(column: string, query: string, options?: { language?: string })`: Phrase full-text search
- `wfts(column: string, query: string, options?: { language?: string })`: WebSearch full-text search

#### Array Operations

- `cs(column: string, value: unknown[])`: Contains array
- `cd(column: string, value: unknown[])`: Contained in array
- `ov(column: string, value: unknown[])`: Overlaps with array
- `sl(column: string, value: unknown[])`: Array starts with
- `sr(column: string, value: unknown[])`: Array ends with
- `nxl(column: string, value: unknown[])`: Array does not start with
- `nxr(column: string, value: unknown[])`: Array does not end with
- `adj(column: string, value: unknown[])`: Array is adjacent to

#### Ordering

- `order(column: string, options?: { ascending?: boolean, nullsFirst?: boolean })`: Order results

#### Pagination

- `limit(count: number)`: Limit the number of rows returned
- `offset(count: number)`: Offset results by a number of rows
- `range(from: number, to: number)`: Range-based pagination

#### Execution

- `execute<T = unknown>(options?: ExecuteOptions)`: Execute the query and return all matching rows
- `single<T = unknown>()`: Execute the query and return the first row
- `maybeSingle<T = unknown>()`: Execute the query and return the first row, with error if multiple rows found

## Examples

### Basic CRUD Operations

#### Fetching Data

```typescript
// Get all users
const { data: users } = client.from("users").select().execute();

// Get specific columns
const { data } = client.from("users").select("id, username, email").execute();

// Get a single user
const { data: user } = client.from("users").eq("id", 123).single();
```

#### Filtering Data

```typescript
// Basic filters
const { data } = client
  .from("products")
  .gte("price", 100)
  .lt("price", 200)
  .execute();

// AND conditions are applied by default
const { data: activeExpensiveProducts } = client
  .from("products")
  .eq("active", true)
  .gt("price", 100)
  .execute();

// OR conditions
const { data } = client
  .from("products")
  .or((f) => f.eq("category", "electronics"), (f) => f.eq("category", "computers"))
  .execute();
```

#### Pagination

```typescript
// Limit and offset
const { data: page1 } = client.from("products").limit(20).execute();
const { data: page2 } = client.from("products").limit(20).offset(20).execute();

// Range based pagination
const { data } = client.from("products").range(0, 9).execute(); // First 10 items
```

#### Ordering

```typescript
// Order by a column (ascending by default)
const { data } = client.from("products").order("price").execute();

// Descending order
const { data } = client
  .from("products")
  .order("price", { ascending: false })
  .execute();

// Order with null handling
const { data } = client
  .from("products")
  .order("price", { ascending: true, nullsFirst: false })
  .execute();
```

## License

[MIT](https://gitlab.waffly.xyz/rbxts/roblox-postgrest/-/blob/main/LICENSE)

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
