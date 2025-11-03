import { DataTypes, Model } from "sequelize";
import { sequelize } from "./index";

export class Addon extends Model {
  declare id: number;
  declare name: string;
  declare version: string;
  declare enabled: boolean;
}

Addon.init({
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  version: { type: DataTypes.STRING, allowNull: false },
  enabled: { type: DataTypes.BOOLEAN, defaultValue: true }
}, { sequelize, tableName: "addons" });
