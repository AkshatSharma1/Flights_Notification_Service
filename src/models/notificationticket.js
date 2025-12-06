'use strict';
const { Model } = require('sequelize');
const {Enums} = require('../utils/common')
const {PENDING, SUCCESS, FAILED} = Enums.NOTIFICATION_STATUS
module.exports = (sequelize, DataTypes) => {
  class NotificationTicket extends Model {
    static associate(models) {
      // define association here
    }
  }
  NotificationTicket.init(
    {
      subject: { type: DataTypes.STRING, allowNull: false },
      content: { type: DataTypes.TEXT, allowNull: false },
      recepientEmail: {
        type: DataTypes.STRING,
        allowNull: false,
        validate: { isEmail: true },
      },
      status: {
        type: DataTypes.ENUM,
        values: [PENDING, SUCCESS, FAILED],
        defaultValue: PENDING,
        allowNull: false,
      },
      notificationTime: { type: DataTypes.DATE, allowNull: false },
    },
    {
      sequelize,
      modelName: "NotificationTicket",
      tableName: 'notification_tickets'
    }
  );
  return NotificationTicket;
};