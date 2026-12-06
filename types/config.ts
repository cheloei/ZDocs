export type TextDirection = "rtl" | "ltr";

export interface ZDocsConfigType {
  basic: BasicZDocsConfig;
  locale: ZDocsLocalesConfig;
  content: {
    docsBaseDir: string;
    publicBasePath: string;
    projects: ZDocsProjectsConfig[];
  };
}

export interface BasicZDocsConfig {
  dir: TextDirection;
  lang: string;
  private: boolean;
}

export interface ZDocsLocalesConfig {
  common: {
    home: string;
    docs: string;
    reload: string;
    copy: string;
    copied: string;
    copyError: string;
    backToHome: string;
    loading: string;
    menuLoading: string;
    contentNotFound: string;
  };
  home: {
    badge: string;
    title: string;
  };
  navigation: {
    next: string;
    previous: string;
    tableOfContents: string;
    menu: string;
  };
  editor: {
    newDoc: string;
    open: string;
    save: string;
    copyMd: string;
    chars: string;
    defaultContent: string;
    fileNamePrompt: string;
    defaultFileName: string;
    confirmClear: string;
    copied: string;
    copyFailed: string;
  };
  error: {
    pageNotFound: string;
    internalServerError: string;
    unknownError: string;
    detailsTitle: string;
    copyDetails: string;
  };
}

export interface ZDocsProjectsConfig {
  path: string;
  title?: string;
  description?: string;
  dir?: TextDirection;
  lang?: string;
  locale?: ZDocsLocalesConfig;
  private?: boolean;
  sections?: ZDocsProjectSectionsConfig[];
}

export interface ZDocsProjectSectionsConfig {
  path: string;
  title: string;
  subs?: ZDocsProjectSectionsConfig[];
}

export interface ResolvedProjectConfig {
  dir: TextDirection;
  lang: string;
  locale: ZDocsLocalesConfig;
  private: boolean;
  ssr: boolean;
  project: ZDocsProjectsConfig | null;
}