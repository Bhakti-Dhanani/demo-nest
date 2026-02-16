import 'dotenv/config';
import { Module } from "@nestjs/common";
import { DataSource, DataSourceOptions } from "typeorm";

const dataSourceOptions: DataSourceOptions = {
    type: "postgres",
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: [__dirname + "/**/*.entity{.ts,.js}"],
    synchronize: process.env.DB_SYNCHRONIZE === "true",
    logging: true,
};

@Module({
    providers: [
        {
            provide: 'DATA_SOURCE',
            useFactory: async () => {
                const dataSource = new DataSource(dataSourceOptions);
                await dataSource.initialize();
                return dataSource;
            },
        },
    ],
    exports: ['DATA_SOURCE'],
})
export class DatabaseModule { }