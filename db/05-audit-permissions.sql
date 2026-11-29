USE review_kantin;
GO

IF USER_ID('praktikum_user') IS NULL
    THROW 50011, 'User database praktikum_user tidak ditemukan.', 1;
GO

GRANT SELECT, INSERT ON OBJECT::dbo.AUDIT_LOGS TO praktikum_user;
DENY UPDATE, DELETE ON OBJECT::dbo.AUDIT_LOGS TO praktikum_user;
GO

PRINT 'Permission AUDIT_LOGS dibatasi ke SELECT dan INSERT.';
GO
