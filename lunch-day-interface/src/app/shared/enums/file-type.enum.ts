export enum FileTypeEnum {
    PDF = 'PDF',
    XML = 'XML',
    PNG = 'PNG',
    JPG = 'JPG',
    XLSX = 'xlsx',
}

export enum EndFileEnum {
    PDF = '.pdf',
    XML = '.xml',
    PNG = '.png',
    JPG = '.jpg',
    XLSX = '.vnd.openxmlformats-officedocument.spreadsheetml.sheet',
}

export type FileTypeStructure = {
    type: string
    value: FileTypeEnum
    end: EndFileEnum[]
}

export const FileType: Record<FileTypeEnum, FileTypeStructure> = {
    [FileTypeEnum.PDF]: {
        type: 'application/pdf',
        value: FileTypeEnum.PDF,
        end: [EndFileEnum.PDF],
    },
    [FileTypeEnum.XML]: {
        type: 'text/xml',
        value: FileTypeEnum.XML,
        end: [EndFileEnum.XML],
    },
    [FileTypeEnum.PNG]: {
        type: 'image/png',
        value: FileTypeEnum.PNG,
        end: [EndFileEnum.PNG],
    },
    [FileTypeEnum.JPG]: {
        type: 'image/jpeg',
        value: FileTypeEnum.JPG,
        end: [EndFileEnum.JPG],
    },
    [FileTypeEnum.XLSX]: {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        value: FileTypeEnum.XLSX,
        end: [EndFileEnum.XLSX],
    },
}
