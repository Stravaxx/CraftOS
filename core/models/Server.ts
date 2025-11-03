import { DataTypes, Model } from "sequelize";
import { sequelize } from "./index";

export class Server extends Model {
  declare id: number;
  declare name: string;
  declare nodeId: number;
  declare type: string;
  declare status: string;
}

Server.init({
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  nodeId: { type: DataTypes.INTEGER, allowNull: false },
  type: { type: DataTypes.STRING, allowNull: false },
  status: { type: DataTypes.STRING, defaultValue: "offline" }
}, { sequelize, tableName: "servers" });
