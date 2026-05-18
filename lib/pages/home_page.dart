// ignore_for_file: use_build_context_synchronously, deprecated_member_use

import 'dart:async';

import 'package:currency/main.dart';
import 'package:flutter_slidable/flutter_slidable.dart';
import 'package:purchases_flutter/purchases_flutter.dart';
import 'package:purchases_ui_flutter/purchases_ui_flutter.dart';
import 'package:currency/generated/l10n.dart';
import 'package:currency/providers/purchage_model.dart';
import 'package:currency/routes/app_routes.dart';
import 'package:flutter/material.dart';
import 'package:currency/providers/recorder_model.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

class HomePage extends StatefulWidget {
  const HomePage({super.key});

  @override
  State<HomePage> createState() => _HomePageState();
}

class _HomePageState extends State<HomePage> with RouteAware {
  int selectIndex = 0;

  @override
  void initState() {
    final recorderModel = Provider.of<RecorderModel>(context, listen: false);
    recorderModel.queryData();
    getBaseRate();
    super.initState();
    purchasesListener();
  }

  void getBaseRate() async {
    try {
      final response = await dio.get('https://fxapi.app/api/usd.json');
      Map<String, dynamic> data = response.data;
      debugPrint(data['rates'].toString());
    } catch (e) {
      e.toString();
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
  void didPopNext() {}

  void deleteById(int index, String id) {
    setState(() {
      selectIndex = 0;
    });
    final recorderModel = Provider.of<RecorderModel>(context, listen: false);
    recorderModel.deleteById(index, id);
  }

  void _onPressed() async {
    context.push('/newEvent');
  }

  void _onSelected(int index) {
    setState(() {
      selectIndex = index;
    });
  }

  Future<void> _onPruchage() async {
    await RevenueCatUI.presentPaywall();
  }

  Widget buildRecord(RecorderModel recorderModel) {
    return ListView.builder(
      itemCount: recorderModel.list.length,
      itemBuilder: (BuildContext context, int index) {
        return GestureDetector(
          onTap: () => _onSelected(index),
          child: Container(
            margin: .only(bottom: 12),
            child: Slidable(
              key: ValueKey(index),
              enabled: recorderModel.list.length > 2,
              endActionPane: ActionPane(
                motion: const DrawerMotion(),
                children: [
                  SlidableAction(
                    onPressed: (context) => deleteById(
                      index,
                      recorderModel.list[index]["id"].toString(),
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
                                'assets/finance/${recorderModel.list[index]['name']}.webp',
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
                                recorderModel.list[index]['name'],
                                style: TextStyle(fontWeight: .bold),
                              ),
                              SizedBox(
                                width: 62,
                                child: Text(
                                  recorderModel.list[index]['desc'],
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
                      child: Text(
                        recorderModel.list[index]['value'].toString(),
                        textAlign: .right,
                        style: TextStyle(fontSize: 32, fontWeight: .bold),
                      ),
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
            child: Consumer<RecorderModel>(
              builder: (context, recorderModel, child) {
                return buildRecord(recorderModel);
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
