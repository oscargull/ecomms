import { Injectable } from '@angular/core';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Translation, TranslocoLoader } from '@jsverse/transloco';
import { Observable, of } from 'rxjs';

/**
 * Server-side Transloco loader. Reads translation JSON from the source
 * `public/i18n` directory during SSR prerendering, where an HTTP request to
 * `/i18n/<lang>.json` would never complete.
 */
@Injectable()
export class ServerTranslocoLoader implements TranslocoLoader {
  getTranslation(lang: string): Observable<Translation> {
    const candidates = [
      join(process.cwd(), 'public', 'i18n', `${lang}.json`),
      join(process.cwd(), 'src', 'main', 'angular', 'public', 'i18n', `${lang}.json`),
    ];

    for (const candidate of candidates) {
      if (!existsSync(candidate)) continue;
      try {
        return of(JSON.parse(readFileSync(candidate, 'utf8')) as Translation);
      } catch {
        break;
      }
    }

    return of({});
  }
}
