// ignore_for_file: use_build_context_synchronously, deprecated_member_use

import 'dart:async';

import 'package:currency/main.dart';
import 'package:currency/providers/currency_model.dart';
import 'package:flutter_slidable/flutter_slidable.dart';
import 'package:intl/intl.dart';
import 'package:purchases_flutter/purchases_flutter.dart';
import 'package:purchases_ui_flutter/purchases_ui_flutter.dart';
import 'package:currency/generated/l10n.dart';
import 'package:currency/providers/purchage_model.dart';
import 'package:currency/routes/app_routes.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> with RouteAware {
  final TextEditingController controller = TextEditingController();
  int selectIndex = 0;
  String selectName = 'USD';
  double selectValue = 0;
  Map<String, dynamic> rates = {};
  final formatter = NumberFormat('#,##0.00');

  @override
  void initState() {
    final currencyModel = Provider.of<CurrencyModel>(context, listen: false);
    currencyModel.queryData(1);
    getBaseRate();
    super.initState();
    purchasesListener();
  }

  Future<void> initRate() async {
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    int? index = prefs.getInt('index');
    if (index != null) {
      setState(() {
        selectIndex = index;
      });
    }
    double? value = prefs.getDouble('value');
    if (value != null) {
      setState(() {
        selectValue = value;
      });
    }
    String? name = prefs.getString('name');
    if (name != null) {
      setState(() {
        selectName = name;
      });
    }
  }

  void getBaseRate() async {
    try {
      final response = await dio.get('https://fxapi.app/api/usd.json');
      Map<String, dynamic> data = response.data;
      setState(() {
        rates = data['rates'];
      });
    } catch (e) {
      e.toString();
      debugPrint(e.toString());
    }
  }

  void purchasesListener() {
    WidgetsBinding.instance.addPostFrameCallback((_) {
      Purchases.addCustomerInfoUpdateListener((customerInfo) {
        bool isPro =
            customerInfo.entitlements.all["FxConvert Pro"]?.isActive ?? false;
        if (isPro) {
          final purchageModel = Provider.of<PurchageModel>(
            context,
            listen: false,
          );
          purchageModel.evaluate(true);
        } else {
          final purchageModel = Provider.of<PurchageModel>(
            context,
            listen: false,
          );
          purchageModel.evaluate(false);
        }
      });
    });
  }

  @override
  void dispose() {
    routeObserver.unsubscribe(this);
    super.dispose();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    routeObserver.subscribe(this, ModalRoute.of(context)!);
  }

  @override
  void didPopNext() {
    final currencyModel = Provider.of<CurrencyModel>(context, listen: false);
    currencyModel.queryData(1);
  }

  Future<void> deleteById(int id, String name) async {
    setState(() {
      selectIndex = 0;
      selectName = name;
    });
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    await prefs.setInt('index', 0);
    await prefs.setString('name', name);
    final currencyModel = Provider.of<CurrencyModel>(context, listen: false);
    currencyModel.update(id, 2);
  }

  void _onPressed() async {
    context.push('/newEvent');
  }

  Future<void> _onSelected(int index, String name) async {
    final SharedPreferences prefs = await SharedPreferences.getInstance();
    await prefs.setInt('index', index);
    await prefs.setString('name', name);
    setState(() {
      selectIndex = index;
    });
    controller.text = '';
  }

  Future<void> _onPruchage() async {
    await RevenueCatUI.presentPaywall();
  }

  void keyTap(String key) {
    controller.text = controller.text + key;
    setState(() {
      selectValue = double.parse(controller.text);
    });
    debugPrint(selectValue.toString());
  }

  Widget buildAmount(String name) {
    //USD 1 6.7
    //CNY 1 1/6.7
    //selectName
    return Text(
      rates[name] != null ? formatter.format(rates[name] * selectValue) : "1",
      textAlign: .right,
      style: TextStyle(fontSize: 32, fontWeight: .bold),
    );
  }

  Widget buildRecord(CurrencyModel currencyModel) {
    return ListView.builder(
      itemCount: currencyModel.list.length,
      itemBuilder: (BuildContext context, int index) {
        return GestureDetector(
          onTap: () => _onSelected(index, currencyModel.list[index]['name']),
          child: Container(
            margin: .only(bottom: 12),
            child: Slidable(
              key: ValueKey(index),
              enabled: currencyModel.list.length > 2,
              endActionPane: ActionPane(
                motion: const DrawerMotion(),
                children: [
                  SlidableAction(
                    onPressed: (context) => deleteById(
                      currencyModel.list[index]["id"],
                      currencyModel.list[index]['name'],
                    ),
                    backgroundColor: Color(0xFFFE4A49),
                    foregroundColor: Colors.white,
                    icon: Icons.delete,
                    label: S.current.delete,
                    borderRadius: .circular(12),
                  ),
                ],
              ),
              child: Container(
                padding: .only(top: 8, bottom: 8, left: 8, right: 8),
                margin: .only(left: 12, right: 12),
                decoration: BoxDecoration(
                  borderRadius: .circular(12),
                  color: selectIndex == index
                      ? Color(0xFFF3DEBD)
                      : Theme.of(context).colorScheme.onPrimary,
                ),
                child: Row(
                  spacing: 12,
                  children: [
                    Container(
                      padding: .all(8),
                      decoration: BoxDecoration(
                        borderRadius: .circular(12),
                        color: Theme.of(context).colorScheme.secondary,
                      ),
                      child: Row(
                        spacing: 6,
                        children: [
                          Container(
                            decoration: BoxDecoration(
                              boxShadow: [
                                BoxShadow(
                                  color: Theme.of(
                                    context,
                                  ).colorScheme.outlineVariant,
                                  blurRadius: 8,
                                  offset: Offset(0, 4),
                                ),
                              ],
                            ),
                            child: ClipRRect(
                              borderRadius: .circular(6),
                              child: Image.asset(
                                'assets/finance/${currencyModel.list[index]['name']}.webp',
                                width: 32,
                                height: 32,
                                cacheWidth: 60,
                                cacheHeight: 40,
                                fit: .fill,
                              ),
                            ),
                          ),
                          Column(
                            crossAxisAlignment: .start,
                            children: [
                              Text(
                                currencyModel.list[index]['name'],
                                style: TextStyle(fontWeight: .bold),
                              ),
                              SizedBox(
                                width: 62,
                                child: Text(
                                  currencyModel.list[index]['desc'],
                                  maxLines: 1,
                                  overflow: TextOverflow.ellipsis,
                                  style: TextStyle(fontSize: 12),
                                ),
                              ),
                            ],
                          ),
                        ],
                      ),
                    ),
                    Expanded(
                      child: buildAmount(currencyModel.list[index]['name']),
                    ),
                  ],
                ),
              ),
            ),
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Theme.of(context).colorScheme.secondary,
      appBar: AppBar(
        backgroundColor: Theme.of(context).colorScheme.secondary,
        title: Text(S.current.app_name, style: TextStyle(fontSize: 18)),
        centerTitle: true,
        elevation: 0,
        leading: IconButton(
          onPressed: _onPruchage,
          icon: Icon(Icons.diamond_outlined, color: Color(0xFFFACC15)),
        ),
        actions: [IconButton(onPressed: _onPressed, icon: Icon(Icons.add))],
      ),
      body: Column(
        children: [
          Expanded(
            child: Consumer<CurrencyModel>(
              builder: (context, currencyModel, child) {
                return buildRecord(currencyModel);
              },
            ),
          ),
          Container(
            padding: .only(top: 12, left: 16, right: 16),
            margin: .only(bottom: 24),
            child: Column(
              spacing: 8,
              children: [
                Row(
                  spacing: 12,
                  children: [
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.outlineVariant,
                            borderRadius: .circular(60),
                          ),
                          child: Icon(
                            Icons.backspace_outlined,
                            size: 32,
                            fontWeight: .w400,
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.outlineVariant,
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            'C',
                            style: TextStyle(fontWeight: .w500, fontSize: 32),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.outlineVariant,
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '%',
                            style: TextStyle(fontWeight: .w500, fontSize: 32),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Color(0xFFFF9500),
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '÷',
                            style: TextStyle(
                              fontWeight: .w500,
                              fontSize: 48,
                              color: Colors.white,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                Row(
                  spacing: 12,
                  children: [
                    Expanded(
                      child: GestureDetector(
                        onTap: () => keyTap('7'),
                        child: AspectRatio(
                          aspectRatio: 1.10,
                          child: Container(
                            alignment: .center,
                            decoration: BoxDecoration(
                              color: Theme.of(context).colorScheme.onPrimary,
                              borderRadius: .circular(60),
                            ),
                            child: Text(
                              '7',
                              style: TextStyle(fontWeight: .w500, fontSize: 32),
                            ),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.onPrimary,
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '8',
                            style: TextStyle(fontWeight: .w500, fontSize: 32),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.onPrimary,
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '9',
                            style: TextStyle(fontWeight: .w500, fontSize: 32),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Color(0xFFFF9500),
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '×',
                            style: TextStyle(
                              fontWeight: .w500,
                              fontSize: 48,
                              color: Colors.white,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                Row(
                  spacing: 12,
                  children: [
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.onPrimary,
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '4',
                            style: TextStyle(fontWeight: .w500, fontSize: 32),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.onPrimary,
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '5',
                            style: TextStyle(fontWeight: .w500, fontSize: 32),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.onPrimary,
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '6',
                            style: TextStyle(fontWeight: .w500, fontSize: 32),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Color(0xFFFF9500),
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '-',
                            style: TextStyle(
                              fontWeight: .w500,
                              fontSize: 48,
                              color: Colors.white,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                Row(
                  spacing: 12,
                  children: [
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.onPrimary,
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '1',
                            style: TextStyle(fontWeight: .w500, fontSize: 32),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.onPrimary,
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '2',
                            style: TextStyle(fontWeight: .w500, fontSize: 32),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.onPrimary,
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '3',
                            style: TextStyle(fontWeight: .w500, fontSize: 32),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Color(0xFFFF9500),
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '+',
                            style: TextStyle(
                              fontWeight: .w500,
                              fontSize: 48,
                              color: Colors.white,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
                Row(
                  spacing: 12,
                  children: [
                    Expanded(
                      flex: 2,
                      child: AspectRatio(
                        aspectRatio: 2.25,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.onPrimary,
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '0',
                            style: TextStyle(fontWeight: .w500, fontSize: 32),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Theme.of(context).colorScheme.onPrimary,
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '.',
                            style: TextStyle(fontWeight: .w500, fontSize: 32),
                          ),
                        ),
                      ),
                    ),
                    Expanded(
                      child: AspectRatio(
                        aspectRatio: 1.10,
                        child: Container(
                          alignment: .center,
                          decoration: BoxDecoration(
                            color: Color(0xFFFF9500),
                            borderRadius: .circular(60),
                          ),
                          child: Text(
                            '=',
                            style: TextStyle(
                              fontWeight: .w500,
                              fontSize: 48,
                              color: Colors.white,
                            ),
                          ),
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
