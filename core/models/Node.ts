import { DataTypes, Model } from "sequelize";
import { sequelize } from "./index";

export class Node extends Model {
  declare id: number;
  declare name: string;
  declare ip: string;
  declare isOnline: boolean;
  declare status: string;
}

Node.init({
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  ip: { type: DataTypes.STRING, allowNull: false },
  isOnline: { type: DataTypes.BOOLEAN, defaultValue: false },
  status: { type: DataTypes.STRING, defaultValue: "unknown" }
}, { sequelize, tableName: "nodes" });
