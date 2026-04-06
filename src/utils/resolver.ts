import recognizer from '../utils/recognizer';

import LocaleFileInterface from '../interfaces/locale-file';

/**
 * Resolver the language file.
 *
 * @param files
 * @param locale
 */
export default function resolver(
  files: Record<string, any> | Record<string, () => Promise<any>>,
  locale: string
): LocaleFileInterface[] {
  const { isJsonLocale, isPhpLocale, getJsonFile, getPhpFile } = recognizer(files);

  const jsonLocale = isJsonLocale(locale) ? files[getJsonFile(locale)] : undefined;
  const phpLocale = isPhpLocale(locale) ? files[getPhpFile(locale)] : undefined;

  const getType = (obj: any) => Object.prototype.toString.call(obj);

  const normalize = (file: any): any => {
    const type = getType(file);

    if (!file) return { default: {} };

    if (type === '[object Promise]' || type === '[object Module]') {
      return file;
    }

    if (type === '[object Function]') {
      return file();
    }

    if (type === '[object Object]') {
      return file.default ? file : { default: file };
    }

    return { default: {} };
  };

  if (
    ['[object Promise]', '[object Module]'].includes(getType(jsonLocale)) ||
    ['[object Promise]', '[object Module]'].includes(getType(phpLocale))
  ) {
    return [normalize(jsonLocale), normalize(phpLocale)];
  }

  if (getType(jsonLocale) === '[object Object]' || getType(phpLocale) === '[object Object]') {
    return [normalize(jsonLocale), normalize(phpLocale)];
  }

  if (getType(jsonLocale) === '[object Function]' || getType(phpLocale) === '[object Function]') {
    return [normalize(jsonLocale), normalize(phpLocale)];
  }

  return [normalize(jsonLocale), normalize(phpLocale)];
}
