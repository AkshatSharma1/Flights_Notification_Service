'use strict';
/** @type {import('sequelize-cli').Migration} */
const {Enums} = require('../utils/common')
const {PENDING, SUCCESS, FAILED} = Enums.NOTIFICATION_STATUS
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable("notification_tickets", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      subject: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      content: {
        type: Sequelize.TEXT, //for long texts for ai features
        allowNull: false,
      },
      recepientEmail: {
        type: Sequelize.STRING,
        allowNull: false,
        validate: { isEmail: true },
      },
      status: {
        type: Sequelize.ENUM,
        values: [PENDING, SUCCESS, FAILED],
        defaultValue: PENDING,
        allowNull: false,
      },
      notificationTime: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable("notification_tickets");
  }
};