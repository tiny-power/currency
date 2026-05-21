import 'package:currency/database_helper.dart';
import 'package:flutter/foundation.dart';

class CurrencyModel extends ChangeNotifier {
  List<Map> _list = [];

  List<Map> get list => _list;

  void queryData(int status) async {
    final db = await DatabaseHelper().database;
    try {
      var listData = await db.rawQuery(
        'SELECT * FROM Currency WHERE status = $status',
      );
      _list = listData.toList();
    } catch (e) {
      e.toString();
    }
    notifyListeners();
  }

  void queryByKeyword(String keyword) async {
    final db = await DatabaseHelper().database;
    try {
      var listData = await db.rawQuery(
        'SELECT * FROM Currency WHERE name Like "%$keyword%" OR desc LIKE "%$keyword%"',
      );
      _list = listData.toList();
    } catch (e) {
      e.toString();
    }
    notifyListeners();
  }

  void update(int id, int status) async {
    final db = await DatabaseHelper().database;
    try {
      await db.rawUpdate('UPDATE Currency SET status = $status WHERE id = $id');
      var listData = await db.rawQuery(
        'SELECT * FROM Currency WHERE status = 1',
      );
      _list = listData.toList();
    } catch (e) {
      e.toString();
    }
    notifyListeners();
  }
}
