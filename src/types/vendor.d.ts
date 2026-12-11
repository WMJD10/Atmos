interface PapaParseResult<T> {
  data: T[];
  errors: Array<{ message: string }>;
}

interface PapaParseConfig {
  header: boolean;
  dynamicTyping: boolean;
  skipEmptyLines: boolean;
}

interface PapaGlobal {
  parse: <T>(input: string, config: PapaParseConfig) => PapaParseResult<T>;
}

interface FuseSearchResult<T> {
  item: T;
  score?: number;
}

interface FuseSearchOptions {
  keys: Array<{ name: string; weight: number }>;
  threshold: number;
  ignoreLocation: boolean;
  includeScore: boolean;
}

declare class Fuse<T> {
  constructor(collection: T[], options: FuseSearchOptions);
  search(query: string): FuseSearchResult<T>[];
}

declare const Papa: PapaGlobal;
