export interface ZDocsConfigType {
  basic: BasicZDocsConfg;
  locale: ZDocsLocalesConfig;
  content: {
    docsBaseDire: string;
    projects: ZDocsProjectsConfig[];
  };
}

export interface BasicZDocsConfg {
  dir: "rtl" | "ltr";
  lang: string;
}

export interface ZDocsLocalesConfig {
  common: {
    home: string;
    reload: string;
    copy: string;
    copied: string;
    copyError: string;
    backToHome: string;
    loading: string;
    menuLoading: string;
    contentNotFound: string;
  };
  navigation: {
    next: string;
    previous: string;
    tableOfContents: string;
    menu: string;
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
  sections?: ZDocsProjectSectionsConfig[];
}

export interface ZDocsProjectSectionsConfig {
  path: string;
  title: string;
  subs?: ZDocsProjectSectionsConfig[];
}
